-- Blitzer-Meldungen der Techniker. Bewusste Ausnahme von der Trennung nach Firma: alle Techniker aller Firmen,
-- deren Firma den Blitzerwarner freigegeben hat, sehen alle Meldungen in ihrer Nähe. Nach außen gibt es
-- weder Firma noch Person: die Tabelle ist gesperrt, gelesen und geschrieben wird nur über die Funktionen unten.
create table public.speed_camera_reports (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('fest', 'mobil')),
  lat double precision not null check (lat between -90 and 90),
  lng double precision not null check (lng between -180 and 180),
  created_at timestamptz not null default now(),
  reported_by uuid not null default auth.uid() references auth.users (id) on delete cascade
);
-- Für den Umkreis (Rechteck vorfiltern) und für Limit/Aufräumen pro Person.
create index speed_camera_reports_pos on public.speed_camera_reports (lat, lng);
create index speed_camera_reports_user on public.speed_camera_reports (reported_by, created_at);
alter table public.speed_camera_reports enable row level security;
-- Keine Regeln: direkt kommt niemand (außer service_role) an die Tabelle.
revoke all on public.speed_camera_reports from anon, authenticated;
grant select, insert, update, delete on public.speed_camera_reports to service_role;

-- Darf der Benutzer den Blitzerwarner nutzen? (Firma hat ihn freigegeben.) Mit `only_technician` auch die Rolle prüfen.
create function private.speed_cameras_enabled(only_technician boolean) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p join public.companies c on c.id = p.company_id
    where p.id = (select auth.uid()) and c.speed_camera_allowed and (not only_technician or p.role = 'techniker')
  );
$$;
revoke execute on function private.speed_cameras_enabled(boolean) from public;
grant execute on function private.speed_cameras_enabled(boolean) to authenticated, service_role;

-- Meldungen im Umkreis (Meter, 1000..25000). Mobile Blitzer gelten 8 Stunden, feste 365 Tage.
-- `own` = vom Aufrufer selbst gemeldet (nur dann darf er sie löschen). Wer nicht berechtigt ist, bekommt nichts.
create function public.speed_cameras_near(p_lat double precision, p_lng double precision, p_radius_m integer default 10000)
returns table (id uuid, kind text, lat double precision, lng double precision, created_at timestamptz, own boolean)
language sql stable security definer set search_path = ''
as $$
  with q as (
    select p_lat as la, p_lng as lo, least(greatest(coalesce(p_radius_m, 10000), 1000), 25000)::double precision as r
  ), box as (
    select la, lo, r, r / 111320.0 as dlat, r / (111320.0 * greatest(cos(radians(least(abs(la), 89))), 0.01)) as dlng from q
  )
  select s.id, s.kind, s.lat, s.lng, s.created_at, s.reported_by = (select auth.uid())
  from public.speed_camera_reports s, box
  where (select private.speed_cameras_enabled(false))
    and s.lat between box.la - box.dlat and box.la + box.dlat
    and s.lng between box.lo - box.dlng and box.lo + box.dlng
    and 2 * 6371000 * asin(sqrt(least(1,
          power(sin(radians(s.lat - box.la) / 2), 2)
          + cos(radians(box.la)) * cos(radians(s.lat)) * power(sin(radians(s.lng - box.lo) / 2), 2)))) <= box.r
    and s.created_at > now() - case s.kind when 'mobil' then interval '8 hours' else interval '365 days' end
  order by s.created_at desc
  limit 300;
$$;
revoke execute on function public.speed_cameras_near(double precision, double precision, integer) from public;
grant execute on function public.speed_cameras_near(double precision, double precision, integer) to authenticated, service_role;

-- Melden: nur Techniker einer freigegebenen Firma. Höchstens 20 pro Person in 24 Stunden (PT429).
-- Gleiche Art innerhalb von 30 m in den letzten 8 Stunden gilt als schon gemeldet (PT409); die Meldung wird dann nicht gespeichert.
create function public.report_speed_camera(p_kind text, p_lat double precision, p_lng double precision) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  me constant uuid := (select auth.uid());
  new_id uuid;
begin
  if not (select private.speed_cameras_enabled(true)) then
    raise exception 'Blitzer melden ist nicht freigegeben' using errcode = '42501';
  end if;
  if (select count(*) from public.speed_camera_reports where reported_by = me and created_at > now() - interval '24 hours') >= 20 then
    raise exception 'Zu viele Blitzer-Meldungen in 24 Stunden' using errcode = 'PT429';
  end if;
  if exists (
    select 1 from public.speed_camera_reports s
    where s.kind = p_kind and s.created_at > now() - interval '8 hours'
      and s.lat between p_lat - 0.0005 and p_lat + 0.0005 and s.lng between p_lng - 0.001 and p_lng + 0.001
      and 2 * 6371000 * asin(sqrt(least(1,
            power(sin(radians(s.lat - p_lat) / 2), 2)
            + cos(radians(p_lat)) * cos(radians(s.lat)) * power(sin(radians(s.lng - p_lng) / 2), 2)))) <= 30
  ) then
    raise exception 'Dieser Blitzer ist schon gemeldet' using errcode = 'PT409';
  end if;
  insert into public.speed_camera_reports (kind, lat, lng, reported_by) values (p_kind, p_lat, p_lng, me) returning id into new_id;
  return new_id;
end;
$$;
revoke execute on function public.report_speed_camera(text, double precision, double precision) from public;
grant execute on function public.report_speed_camera(text, double precision, double precision) to authenticated, service_role;

-- Löschen: nur die eigene Meldung. Liefert false, wenn es keine eigene mit dieser Id gibt.
create function public.delete_speed_camera_report(p_id uuid) returns boolean
language sql security definer set search_path = ''
as $$
  with gone as (delete from public.speed_camera_reports where id = p_id and reported_by = (select auth.uid()) returning 1)
  select exists (select 1 from gone);
$$;
revoke execute on function public.delete_speed_camera_report(uuid) from public;
grant execute on function public.delete_speed_camera_report(uuid) to authenticated, service_role;

-- Aufräumen: mobile nach 24 Stunden, feste nach 365 Tagen.
create function private.delete_old_speed_cameras() returns void
language sql set search_path = ''
as $$
  delete from public.speed_camera_reports
  where (kind = 'mobil' and created_at < now() - interval '24 hours') or created_at < now() - interval '365 days';
$$;
revoke execute on function private.delete_old_speed_cameras() from public;
do $$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron;
    perform cron.schedule('delete-old-speed-cameras', '30 * * * *', 'select private.delete_old_speed_cameras()');
  else
    raise warning 'pg_cron fehlt: alte Blitzer-Meldungen werden nicht automatisch gelöscht';
  end if;
end;
$$;

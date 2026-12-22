-- Nur die aktuelle Position, eine Zeile pro Techniker. Bewusst KEINE Historie (DSGVO).
-- Position aus = lat und lng leer. Die Zeile wird nicht gelöscht, weil gelöschte Zeilen live
-- ohne Rechteprüfung gemeldet würden.
create table public.live_positions (
  technician_id uuid primary key,
  company_id uuid not null default private.current_company_id(),
  lat double precision check (lat between -90 and 90),
  lng double precision check (lng between -180 and 180),
  heading double precision,
  speed_mps double precision,
  updated_at timestamptz not null default now(),
  -- Pause oder private Fahrt: das Büro sieht nur "Pause", nie den Ort.
  paused_at timestamptz,
  check ((lat is null) = (lng is null)),
  check (paused_at is null or lat is null),
  foreign key (technician_id, company_id) references public.profiles (id, company_id) on delete cascade
);
alter table public.live_positions enable row level security;

create trigger live_positions_updated_at before update on public.live_positions
  for each row execute function private.set_updated_at();

-- Position nur, solange die heutige Tour läuft: ab dem ersten "Losfahren" bis "Nach Hause" oder Ankunft Filiale.
-- Und erst, nachdem der Techniker den Standort-Hinweis bestätigt hat.
-- Das gilt auch, wenn die App auf dem Handy hängt und weiter senden will.
-- shortcut: Fahrten über Mitternacht zählen zum alten Tag, bei Nachtschichten den Tageswechsel verschieben.
create function private.may_share_position() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.tours t
    join public.profiles p on p.id = t.technician_id and p.location_notice_at is not null
    where t.technician_id = (select auth.uid())
      and t.date = (now() at time zone 'Europe/Berlin')::date
      and exists (select 1 from public.tour_stops s where s.tour_id = t.id and s.status <> 'offen')
      and not exists (
        select 1 from public.tour_day_end d
        where d.tour_id = t.id and (d.choice = 'nach-hause' or d.arrived_at is not null)
      )
  );
$$;
revoke execute on function private.may_share_position() from public;
grant execute on function private.may_share_position() to authenticated, service_role;

revoke all on public.live_positions from anon, authenticated;
grant select, insert, update on public.live_positions to authenticated;
grant select, insert, update, delete on public.live_positions to service_role;

-- Alte Positionen (Handy aus, Akku leer) verschwinden nach 12 Stunden aus der Sicht.
create policy "Mitarbeiter sehen Autos ihrer Firma" on public.live_positions
  for select to authenticated
  using (company_id = (select private.current_company_id()) and updated_at > now() - interval '12 hours');
-- Ohne diese Regel könnte die App eine alte eigene Zeile nicht mehr überschreiben.
create policy "Eigene Position lesen" on public.live_positions
  for select to authenticated using (technician_id = (select auth.uid()));
create policy "Eigene Position anlegen" on public.live_positions
  for insert to authenticated
  with check (technician_id = (select auth.uid()) and (lat is null or private.may_share_position()));
create policy "Eigene Position ändern" on public.live_positions
  for update to authenticated
  using (technician_id = (select auth.uid()))
  with check (technician_id = (select auth.uid()) and (lat is null or private.may_share_position()));

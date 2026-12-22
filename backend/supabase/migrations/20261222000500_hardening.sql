-- Härtung nach dem Sicherheitstest: Längen, Zeit- und Zahlenwerte prüfen, Logo-Formate, letzte Verwaltung schützen.
-- Alles nur zusätzliche Prüfungen; gültige Daten und die Apps bleiben unverändert.

-- Freitext begrenzen (Speicher und Anzeige im Büro).
alter table public.companies
  add constraint companies_name_len check (char_length(name) <= 200),
  add constraint companies_phone_len check (char_length(phone) <= 40);
alter table public.profiles
  add constraint profiles_display_name_len check (char_length(display_name) <= 200),
  add constraint profiles_phone_len check (char_length(phone) <= 40),
  add constraint profiles_home_address_len check (char_length(home_address) <= 500);
alter table public.branches
  add constraint branches_name_len check (char_length(name) <= 200),
  add constraint branches_address_len check (char_length(address) <= 500);
alter table public.tours
  add constraint tours_end_label_len check (char_length(end_label) <= 500),
  -- Kein 'infinity' und keine absurden Jahre.
  add constraint tours_date_sane check (date between date '2000-01-01' and date '2100-01-01');
alter table public.tour_stops
  add constraint tour_stops_label_len check (char_length(label) <= 500),
  add constraint tour_stops_address_len check (char_length(address) <= 500),
  add constraint tour_stops_note_len check (char_length(note) <= 2000),
  add constraint tour_stops_phone_len check (char_length(phone) <= 40),
  add constraint tour_stops_done_note_len check (char_length(done_note) <= 2000),
  -- between ist für 'infinity' falsch: damit sind auch unendliche Zeiten ausgeschlossen.
  add constraint tour_stops_times_sane check (
    (arrived_at is null or arrived_at between timestamptz '2000-01-01 00:00+00' and timestamptz '2100-01-01 00:00+00')
    and (eta_at is null or eta_at between timestamptz '2000-01-01 00:00+00' and timestamptz '2100-01-01 00:00+00')
    and (planned_at is null or planned_at between timestamptz '2000-01-01 00:00+00' and timestamptz '2100-01-01 00:00+00')
    and (window_from is null or window_from between timestamptz '2000-01-01 00:00+00' and timestamptz '2100-01-01 00:00+00')
    and (window_to is null or window_to between timestamptz '2000-01-01 00:00+00' and timestamptz '2100-01-01 00:00+00')
  );
-- Etage/Lage beim Kunden, z. B. "3. OG" oder "EG links". Die Verwaltung pflegt sie wie die anderen Stopp-Spalten;
-- Techniker ändern sie nicht (guard_stop_update erlaubt ihnen nur den Fortschritt). `note` bleibt der Infotext ("Was ist kaputt?").
alter table public.tour_stops
  add column floor text check (char_length(floor) <= 50);

alter table public.activity_events
  add constraint activity_events_detail_len check (char_length(detail) <= 500);

-- Position: Richtung 0..360 Grad, Tempo 0..100 m/s. NaN und Infinity fallen durch (NaN ist größer als alles).
alter table public.live_positions
  add constraint live_positions_heading_range check (heading is null or (heading >= 0 and heading <= 360)),
  add constraint live_positions_speed_range check (speed_mps is null or (speed_mps >= 0 and speed_mps <= 100));

-- Der Zeitstempel einer neuen Zeile kommt vom Server, nicht vom Handy (sonst bliebe eine Position "für immer frisch").
create function private.force_updated_at() returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
create trigger live_positions_force_time before insert on public.live_positions
  for each row execute function private.force_updated_at();
create trigger tours_force_time before insert on public.tours
  for each row execute function private.force_updated_at();

-- Einsatzdauer pro Gerät (Spalte bleibt für ältere Apps): Objekt mit ganzen Zahlen 5..480.
create function private.valid_device_minutes(j jsonb) returns boolean
language sql immutable set search_path = ''
as $$
  select jsonb_typeof(j) = 'object' and not exists (
    select 1 from jsonb_each(j) e
    where case when jsonb_typeof(e.value) = 'number' and (e.value #>> '{}') ~ '^[0-9]{1,3}$'
               then (e.value #>> '{}')::int not between 5 and 480 else true end
  );
$$;
grant execute on function private.valid_device_minutes(jsonb) to authenticated, service_role;
alter table public.companies add constraint companies_device_minutes_valid check (private.valid_device_minutes(device_minutes));

-- Logo nur als PNG, JPEG oder WebP (kein SVG).
alter table public.branches drop constraint branches_logo_check;
alter table public.branches add constraint branches_logo_check
  check (logo is null or (logo ~ '^data:image/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$' and length(logo) <= 70000));

-- Es bleibt immer mindestens eine Verwaltung pro Firma: die letzte kann sich weder herabstufen noch entfernen.
-- Gilt für angemeldete Benutzer; Wartung mit service_role und das Löschen der ganzen Firma sind nicht betroffen.
create function private.keep_last_admin() returns trigger
language plpgsql set search_path = ''
as $$
begin
  if (select auth.uid()) is not null
    and old.role = 'verwaltung'
    and (tg_op = 'DELETE' or new.role <> 'verwaltung')
    and exists (select 1 from public.companies where id = old.company_id)
    and not exists (select 1 from public.profiles where company_id = old.company_id and role = 'verwaltung' and id <> old.id)
  then
    raise exception 'Mindestens eine Person muss Verwaltung bleiben' using errcode = 'PT409';
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end;
$$;
create trigger profiles_keep_last_admin before update of role or delete on public.profiles
  for each row execute function private.keep_last_admin();

-- Trigger-Funktionen muss niemand aufrufen: die Ausführungsrechte (Standard: alle) entziehen.
-- Das Anlegen der Trigger hat sie schon geprüft, beim Auslösen wird das Recht nicht mehr gebraucht.
do $$
declare f record;
begin
  for f in
    select p.oid::regprocedure as sig from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'private' and p.prorettype = 'trigger'::regtype
  loop
    execute format('revoke execute on function %s from public, anon, authenticated', f.sig);
  end loop;
end;
$$;

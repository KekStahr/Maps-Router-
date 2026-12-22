-- Stopps einer Tour in Fahrreihenfolge (position ab 0). label = Name des Kunden.
create table public.tour_stops (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null default private.current_company_id(),
  tour_id uuid not null,
  position integer not null check (position >= 0),
  label text not null,
  address text not null,
  lat double precision not null check (lat between -90 and 90),
  lng double precision not null check (lng between -180 and 180),
  status text not null default 'offen' check (status in ('offen', 'unterwegs', 'erledigt')),
  note text,
  phone text,
  arrived_at timestamptz,
  -- Voraussichtliche Ankunft laut Handy, und die erste Schätzung zum Vergleich (Verspätung).
  eta_at timestamptz,
  planned_at timestamptz,
  -- Kurze Notiz des Technikers, z. B. "Kunde nicht da".
  done_note text,
  foreign key (tour_id, company_id) references public.tours (id, company_id) on delete cascade,
  -- Erst am Ende der Transaktion geprüft, damit Umsortieren in einem Rutsch geht.
  constraint tour_stops_position_unique unique (tour_id, position) deferrable initially deferred
);
alter table public.tour_stops enable row level security;

revoke all on public.tour_stops from anon, authenticated;
grant select, insert, update, delete on public.tour_stops to authenticated, service_role;

create policy "Verwaltung darf alles in ihrer Firma" on public.tour_stops
  for all to authenticated
  using (company_id = (select private.managed_company_id()))
  with check (company_id = (select private.managed_company_id()));
create policy "Techniker liest eigene Stopps" on public.tour_stops
  for select to authenticated using (private.owns_tour(tour_id));
create policy "Techniker fügt eigene Stopps hinzu" on public.tour_stops
  for insert to authenticated with check (private.owns_tour(tour_id) and status = 'offen');
create policy "Techniker ändert eigene Stopps" on public.tour_stops
  for update to authenticated
  using (private.owns_tour(tour_id)) with check (private.owns_tour(tour_id));

create function private.guard_stop_update() returns trigger
language plpgsql set search_path = ''
as $$
declare
  allowed constant text[] := array['status', 'position', 'arrived_at', 'eta_at', 'done_note'];
begin
  -- RLS kennt keine Spalten: Techniker ändern nur den Fortschritt, nicht die Adresse.
  if (select auth.uid()) is not null
    and (select private.managed_company_id()) is null
    and to_jsonb(new) - allowed is distinct from to_jsonb(old) - allowed
  then
    raise exception 'Techniker dürfen nur den Fortschritt ändern' using errcode = '42501';
  end if;
  new.planned_at := coalesce(old.planned_at, new.eta_at);
  return new;
end;
$$;
create trigger tour_stops_guard before update on public.tour_stops
  for each row execute function private.guard_stop_update();
create trigger tour_stops_touch after insert or update or delete on public.tour_stops
  for each row execute function private.touch_tour();

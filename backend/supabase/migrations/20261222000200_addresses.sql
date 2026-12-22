-- Adressen: Firma/Filiale und Zuhause pro Techniker, Tagesstart, Blitzerwarner-Freigabe.

-- Das Büro entscheidet, ob die Handy-App einen Blitzerwarner anbieten darf (Voreinstellung: nein).
alter table public.companies
  add column speed_camera_allowed boolean not null default false;
grant update (speed_camera_allowed) on public.companies to authenticated;

-- Reihenfolge der Filialen: die erste ist die Hauptadresse der Firma.
alter table public.branches
  add column created_at timestamptz not null default clock_timestamp();

alter table public.profiles
  -- Wo der Tag beginnt: zu Hause oder in der Firma/Filiale.
  add column start_from text not null default 'firma' check (start_from in ('zuhause', 'firma')),
  -- Firma/Filiale des Technikers. NULL = erste Filiale der Firma (Hauptadresse).
  add column branch_id uuid;
-- Über (id, company_id): die Filiale kann nie zu einer anderen Firma gehören.
-- Wird die Filiale gelöscht, fällt nur branch_id auf NULL (company_id bleibt).
alter table public.profiles
  add foreign key (branch_id, company_id) references public.branches (id, company_id) on delete set null (branch_id);

-- Büro: wie bisher plus die neuen Spalten. Techniker: eigene Zeile, aber nur Zuhause und Tagesstart (Trigger).
grant update (start_from, branch_id) on public.profiles to authenticated;
create policy "Mitarbeiter pflegt eigene Adresse" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Die Zuhause-Adresse sieht nur der Techniker selbst und die Verwaltung: Techniker lesen von
-- profiles ausschließlich die eigene Zeile (Regel "Eigenes Profil lesen"), Kollegen nur über live_positions.
create function private.guard_profile_update() returns trigger
language plpgsql set search_path = ''
as $$
declare
  allowed constant text[] := array['home_address', 'home_lat', 'home_lng', 'start_from', 'location_notice_at'];
begin
  -- RLS kennt keine Spalten: Techniker ändern nur Zuhause und Tagesstart, nicht Rolle, Name oder Schicht.
  -- location_notice_at setzt nur confirm_location_notice() (kein Spaltenrecht für Techniker).
  if (select auth.uid()) is not null
    and (select private.managed_company_id()) is null
    and to_jsonb(new) - allowed is distinct from to_jsonb(old) - allowed
  then
    raise exception 'Techniker dürfen nur Zuhause und Tagesstart ändern' using errcode = '42501';
  end if;
  return new;
end;
$$;
create trigger profiles_guard before update on public.profiles
  for each row execute function private.guard_profile_update();

-- Mitarbeiter, ihre Firma und ihre Rolle. Eine Zeile pro Login.
-- Ohne Zeile hier sieht ein Login gar nichts.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  company_id uuid not null references public.companies (id) on delete cascade,
  display_name text not null check (length(trim(display_name)) > 0),
  role text not null check (role in ('verwaltung', 'techniker')),
  phone text,
  -- Wann der Techniker den Hinweis "Wann wird mein Standort gesendet?" bestätigt hat.
  location_notice_at timestamptz,
  home_address text,
  home_lat double precision check (home_lat between -90 and 90),
  home_lng double precision check (home_lng between -180 and 180),
  check ((home_lat is null) = (home_lng is null)),
  -- Ziel für Fremdschlüssel über (id, company_id): so kann nichts auf eine andere Firma zeigen.
  unique (id, company_id)
);
create index profiles_company on public.profiles (company_id);
alter table public.profiles enable row level security;

-- security definer: liest profiles an RLS vorbei, sonst würde die Regel sich selbst aufrufen.
create function private.current_company_id() returns uuid
language sql stable security definer set search_path = ''
as $$ select company_id from public.profiles where id = (select auth.uid()); $$;

-- Die Firma, die der Benutzer verwaltet. NULL für Techniker und Fremde, damit trifft keine Regel zu.
create function private.managed_company_id() returns uuid
language sql stable security definer set search_path = ''
as $$ select company_id from public.profiles where id = (select auth.uid()) and role = 'verwaltung'; $$;

revoke execute on function private.current_company_id(), private.managed_company_id() from public;
grant execute on function private.current_company_id(), private.managed_company_id() to authenticated, service_role;

-- Firma: nur die eigene Zeile. Das Büro darf Name und Telefon pflegen.
revoke all on public.companies from anon, authenticated;
grant select, update (name, phone, activity_retention_days) on public.companies to authenticated;
grant select, insert, update, delete on public.companies to service_role;

create policy "Eigene Firma lesen" on public.companies
  for select to authenticated using (id = (select private.current_company_id()));
create policy "Verwaltung pflegt eigene Firma" on public.companies
  for update to authenticated
  using (id = (select private.managed_company_id())) with check (id = (select private.managed_company_id()));

-- Profile entstehen nur über die Einladung (functions/invite-employee), die Firma ist danach fest.
revoke all on public.profiles from anon, authenticated;
grant select, delete, update (display_name, role, phone, home_address, home_lat, home_lng)
  on public.profiles to authenticated;
grant select, insert, update, delete on public.profiles to service_role;

create policy "Eigenes Profil lesen" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "Verwaltung liest Mitarbeiter" on public.profiles
  for select to authenticated using (company_id = (select private.managed_company_id()));
create policy "Verwaltung ändert Mitarbeiter" on public.profiles
  for update to authenticated
  using (company_id = (select private.managed_company_id()))
  with check (company_id = (select private.managed_company_id()));
create policy "Verwaltung entfernt andere" on public.profiles
  for delete to authenticated
  using (company_id = (select private.managed_company_id()) and id <> (select auth.uid()));

-- Nur der Mitarbeiter selbst bestätigt, und die erste Zeit bleibt stehen.
create function public.confirm_location_notice() returns void
language sql security definer set search_path = ''
as $$
  update public.profiles set location_notice_at = now()
    where id = (select auth.uid()) and location_notice_at is null;
$$;
revoke execute on function public.confirm_location_notice() from public, anon;
grant execute on function public.confirm_location_notice() to authenticated;

-- Mit dem Profil verschwindet auch der Login.
create function private.delete_login() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  delete from auth.users where id = old.id;
  return null;
end;
$$;
create trigger profiles_delete_login after delete on public.profiles
  for each row execute function private.delete_login();

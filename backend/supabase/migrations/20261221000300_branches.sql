-- Filialen, Ziel von "Zurück zur Filiale".
create table public.branches (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null default private.current_company_id() references public.companies (id) on delete cascade,
  name text not null,
  address text not null,
  lat double precision not null check (lat between -90 and 90),
  lng double precision not null check (lng between -180 and 180),
  unique (id, company_id)
);
create index branches_company on public.branches (company_id);
alter table public.branches enable row level security;

revoke all on public.branches from anon, authenticated;
grant select, insert, update, delete on public.branches to authenticated, service_role;

create policy "Verwaltung darf alles in ihrer Firma" on public.branches
  for all to authenticated
  using (company_id = (select private.managed_company_id()))
  with check (company_id = (select private.managed_company_id()));
create policy "Mitarbeiter lesen Filialen" on public.branches
  for select to authenticated using (company_id = (select private.current_company_id()));

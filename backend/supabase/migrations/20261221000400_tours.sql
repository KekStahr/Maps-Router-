-- Die Tour eines Technikers an einem Tag.
create table public.tours (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null default private.current_company_id(),
  technician_id uuid not null,
  date date not null default (now() at time zone 'Europe/Berlin')::date,
  start_lat double precision not null check (start_lat between -90 and 90),
  start_lng double precision not null check (start_lng between -180 and 180),
  updated_at timestamptz not null default now(),
  foreign key (technician_id, company_id) references public.profiles (id, company_id) on delete cascade,
  unique (technician_id, date),
  unique (id, company_id)
);
create index tours_company_date on public.tours (company_id, date);
alter table public.tours enable row level security;

create function private.set_updated_at() returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
create trigger tours_updated_at before update on public.tours
  for each row execute function private.set_updated_at();

revoke all on public.tours from anon, authenticated;
grant select, insert, update, delete on public.tours to authenticated, service_role;

create policy "Verwaltung darf alles in ihrer Firma" on public.tours
  for all to authenticated
  using (company_id = (select private.managed_company_id()))
  with check (company_id = (select private.managed_company_id()));
create policy "Techniker liest eigene Tour" on public.tours
  for select to authenticated using (technician_id = (select auth.uid()));

-- Für die Regeln der Stopps und der Feierabend-Wahl.
create function private.owns_tour(checked_tour_id uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.tours where id = checked_tour_id and technician_id = (select auth.uid())
  );
$$;
revoke execute on function private.owns_tour(uuid) from public;
grant execute on function private.owns_tour(uuid) to authenticated, service_role;

-- Jede Änderung an Stopps oder Feierabend zählt als Änderung der Tour. So reicht es, live auf Touren zu hören,
-- auch bei gelöschten Stopps (siehe Realtime-Migration).
create function private.touch_tour() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  -- now() ist in einer Transaktion gleich: viele Zeilen lösen nur eine Änderung aus.
  update public.tours set updated_at = now()
    where id = coalesce(new.tour_id, old.tour_id) and updated_at <> now();
  return null;
end;
$$;

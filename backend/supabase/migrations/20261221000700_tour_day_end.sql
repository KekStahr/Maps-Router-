-- Feierabend-Wahl. Eigene Tabelle, damit nur die Verwaltung und der Techniker selbst sie sehen.
create table public.tour_day_end (
  tour_id uuid primary key,
  company_id uuid not null default private.current_company_id(),
  choice text not null check (choice in ('nach-hause', 'filiale')),
  branch_id uuid,
  chosen_at timestamptz not null default now(),
  -- Ankunft an der Filiale. Der Heimweg wird nie erfasst.
  arrived_at timestamptz,
  foreign key (tour_id, company_id) references public.tours (id, company_id) on delete cascade,
  foreign key (branch_id, company_id) references public.branches (id, company_id),
  -- Filiale nur bei "filiale", und dann immer.
  check ((choice = 'filiale') = (branch_id is not null)),
  check (choice = 'filiale' or arrived_at is null)
);
alter table public.tour_day_end enable row level security;

revoke all on public.tour_day_end from anon, authenticated;
grant select, insert, update, delete on public.tour_day_end to authenticated, service_role;

create policy "Verwaltung darf alles in ihrer Firma" on public.tour_day_end
  for all to authenticated
  using (company_id = (select private.managed_company_id()))
  with check (company_id = (select private.managed_company_id()));
create policy "Techniker liest eigene Wahl" on public.tour_day_end
  for select to authenticated using (private.owns_tour(tour_id));
create policy "Techniker setzt eigene Wahl" on public.tour_day_end
  for insert to authenticated with check (private.owns_tour(tour_id));
create policy "Techniker ändert eigene Wahl" on public.tour_day_end
  for update to authenticated
  using (private.owns_tour(tour_id)) with check (private.owns_tour(tour_id));

create trigger tour_day_end_touch after insert or update or delete on public.tour_day_end
  for each row execute function private.touch_tour();

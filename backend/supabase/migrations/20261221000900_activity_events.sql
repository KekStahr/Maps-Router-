-- Meldungen ans Büro, z. B. "Max fährt nach Müller nach Hause". Texte baut die Oberfläche.
create table public.activity_events (
  id bigint generated always as identity primary key,
  company_id uuid not null,
  technician_id uuid not null,
  kind text not null check (kind in (
    'tour-start', 'faehrt-zu-kunde', 'angekommen-kunde', 'nach-hause', 'zur-filiale', 'angekommen-filiale'
  )),
  -- Name des Kunden oder der Filiale.
  detail text,
  created_at timestamptz not null default now(),
  foreign key (technician_id, company_id) references public.profiles (id, company_id) on delete cascade
);
create index activity_events_company_time on public.activity_events (company_id, created_at);
alter table public.activity_events enable row level security;

-- Nur lesen. Geschrieben wird ausschließlich durch die Trigger, niemand kann Meldungen fälschen.
revoke all on public.activity_events from anon, authenticated;
grant select on public.activity_events to authenticated;
grant select, delete on public.activity_events to service_role;

create policy "Nur die eigene Verwaltung liest" on public.activity_events
  for select to authenticated using (company_id = (select private.managed_company_id()));

create function private.log_activity(p_tour_id uuid, p_kind text, p_detail text) returns void
language sql set search_path = ''
as $$
  insert into public.activity_events (company_id, technician_id, kind, detail)
    select company_id, technician_id, p_kind, p_detail from public.tours where id = p_tour_id;
$$;

create function private.position_off(p_tour_id uuid) returns void
language sql set search_path = ''
as $$
  update public.live_positions p
    set lat = null, lng = null, heading = null, speed_mps = null, paused_at = null
    from public.tours t where t.id = p_tour_id and p.technician_id = t.technician_id;
$$;
revoke execute on function private.log_activity(uuid, text, text), private.position_off(uuid) from public;

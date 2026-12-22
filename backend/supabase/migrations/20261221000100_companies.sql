-- Jede Firma ist ein eigener, abgeschlossener Bereich. Keine Firma erfährt, dass es andere gibt.
-- Neue Firmen legt nur der Betreiber an (siehe README), nie die App.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated, service_role;

create table public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) > 0),
  -- Nummer vom Büro, für den Anruf-Knopf der Techniker.
  phone text,
  -- Meldungen und Ankunftszeiten danach löschen. Kürzer geht, länger nicht (DSGVO).
  activity_retention_days integer not null default 30 check (activity_retention_days between 1 and 30),
  created_at timestamptz not null default now()
);
alter table public.companies enable row level security;

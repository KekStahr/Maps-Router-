-- Filial-Marker (Symbol/Logo, Tochterunternehmen), eigene Pausen/Einsatzzeit und Tagesende pro Techniker.

-- Filialen: Zuordnung zu einem Tochterunternehmen, Symbol und optional ein kleines Logo für die Karte.
alter table public.branches
  add column company_label text check (char_length(company_label) <= 100),
  add column icon text not null default 'haus' check (icon in ('haus', 'werkstatt', 'lager', 'buero')),
  -- Kleines Bild als Data-URL (max. ca. 50 KB Bild), damit die Datenbank nicht wächst.
  add column logo text check (logo is null or (logo like 'data:image/%' and length(logo) <= 70000));

-- Pro Mitarbeiter: eigene Pause/Einsatzdauer (NULL = Firmenvorgabe) und wo der Tag endet.
alter table public.profiles
  add column break_minutes integer check (break_minutes between 0 and 120),
  add column service_minutes integer check (service_minutes between 5 and 480),
  add column end_from text not null default 'zuhause' check (end_from in ('zuhause', 'firma')),
  add column end_branch_id uuid;
-- Wie branch_id: die Filiale gehört immer zur selben Firma.
alter table public.profiles
  add foreign key (end_branch_id, company_id) references public.branches (id, company_id) on delete set null (end_branch_id);

-- Nur die Verwaltung pflegt das. Techniker bleiben durch den Trigger guard_profile_update auf Zuhause/Tagesstart beschränkt.
grant update (break_minutes, service_minutes, end_from, end_branch_id) on public.profiles to authenticated;

-- Fester Endpunkt der Tour (z.B. Zuhause oder Filiale), von der Verwaltung gesetzt.
alter table public.tours
  add column end_lat double precision check (end_lat between -90 and 90),
  add column end_lng double precision check (end_lng between -180 and 180),
  add column end_label text,
  add check ((end_lat is null) = (end_lng is null));

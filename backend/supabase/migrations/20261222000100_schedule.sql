-- Arbeitszeiten, Kundentermine und Dauer pro Einsatz, damit der Planer echte Uhrzeiten rechnen kann.

-- Firmenweite Vorgaben. Uhrzeiten gelten in Europe/Berlin.
alter table public.companies
  add column shift_start time not null default '07:30',
  add column shift_end time not null default '16:30',
  -- Pause pro Tag, wird bei der Planung eingerechnet.
  add column break_minutes integer not null default 30 check (break_minutes between 0 and 120),
  -- Arbeit beim Kunden, wenn kein Gerät angegeben ist (übliche Spanne 45-120 Minuten), plus Parken und Hinlaufen.
  add column service_minutes integer not null default 75 check (service_minutes between 5 and 480),
  -- Dauer pro Gerät in Minuten. Fehlt ein Gerät, gilt service_minutes.
  add column device_minutes jsonb not null default '{"waschmaschine": 75, "spuelmaschine": 60, "kuehlschrank": 90, "trockner": 75, "herd": 60}'
    check (jsonb_typeof(device_minutes) = 'object'),
  add column parking_minutes integer not null default 5 check (parking_minutes between 0 and 60),
  add check (shift_start < shift_end);

-- Abweichende Schicht für einzelne Techniker. Leer = Firmenvorgabe.
alter table public.profiles
  add column shift_start time,
  add column shift_end time,
  add check ((shift_start is null) = (shift_end is null)),
  add check (shift_start is null or shift_start < shift_end);

-- Termin beim Kunden (Zeitfenster) und abweichende Dauer für diesen Einsatz.
alter table public.tour_stops
  add column window_from timestamptz,
  add column window_to timestamptz,
  add column service_minutes integer check (service_minutes between 5 and 480),
  add column device text check (device in ('waschmaschine', 'spuelmaschine', 'kuehlschrank', 'trockner', 'herd', 'sonstiges')),
  add check (window_from is null or window_to is null or window_from <= window_to);

-- Automatisch (Planer sortiert) oder manuell (Reihenfolge der Verwaltung bleibt).
alter table public.tours
  add column planning text not null default 'auto' check (planning in ('auto', 'manuell'));

-- Die Verwaltung pflegt die neuen Felder. Techniker ändern weiterhin nur den Fortschritt (Trigger in tour_stops).
grant update (shift_start, shift_end, break_minutes, service_minutes, parking_minutes, device_minutes) on public.companies to authenticated;
grant update (shift_start, shift_end) on public.profiles to authenticated;

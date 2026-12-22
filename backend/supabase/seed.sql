-- Beispieldaten NUR für lokale Entwicklung: zwei Firmen, damit die Trennung sichtbar wird.
-- Nutzer ohne Passwort: Anmelden geht damit nicht (siehe README).
insert into public.companies (id, name, phone) values
  ('00000000-0000-4000-8000-000000000100', 'Beispiel Elektro', '+49 221 0000000'),
  ('00000000-0000-4000-8000-000000000200', 'Muster Sanitär', null);

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-000000000101', 'buero@example.com'),
  ('00000000-0000-4000-8000-000000000102', 'techniker1@example.com'),
  ('00000000-0000-4000-8000-000000000103', 'techniker2@example.com'),
  ('00000000-0000-4000-8000-000000000201', 'buero2@example.com'),
  ('00000000-0000-4000-8000-000000000202', 'techniker3@example.com');

insert into public.profiles (id, company_id, display_name, role, home_address, home_lat, home_lng) values
  ('00000000-0000-4000-8000-000000000101', '00000000-0000-4000-8000-000000000100', 'Büro', 'verwaltung', null, null, null),
  ('00000000-0000-4000-8000-000000000102', '00000000-0000-4000-8000-000000000100', 'Techniker Eins', 'techniker', 'Neumarkt, 50667 Köln', 50.9360, 6.9480),
  ('00000000-0000-4000-8000-000000000103', '00000000-0000-4000-8000-000000000100', 'Techniker Zwei', 'techniker', 'Wiener Platz, 51065 Köln', 50.9620, 7.0040),
  ('00000000-0000-4000-8000-000000000201', '00000000-0000-4000-8000-000000000200', 'Büro', 'verwaltung', null, null, null),
  ('00000000-0000-4000-8000-000000000202', '00000000-0000-4000-8000-000000000200', 'Techniker Drei', 'techniker', null, null, null);

insert into public.branches (company_id, name, address, lat, lng) values
  ('00000000-0000-4000-8000-000000000100', 'Köln', 'Domkloster 4, 50667 Köln', 50.9413, 6.9583),
  ('00000000-0000-4000-8000-000000000200', 'Bonn', 'Markt 1, 53111 Bonn', 50.7350, 7.1020);

insert into public.tours (id, company_id, technician_id, start_lat, start_lng) values
  ('00000000-0000-4000-8000-000000000120', '00000000-0000-4000-8000-000000000100', '00000000-0000-4000-8000-000000000102', 50.9360, 6.9480);

insert into public.tour_stops (company_id, tour_id, position, label, address, lat, lng) values
  ('00000000-0000-4000-8000-000000000100', '00000000-0000-4000-8000-000000000120', 0, 'Kunde A', 'Ebertplatz, 50668 Köln', 50.9508, 6.9583),
  ('00000000-0000-4000-8000-000000000100', '00000000-0000-4000-8000-000000000120', 1, 'Kunde B', 'Rudolfplatz, 50674 Köln', 50.9367, 6.9400);

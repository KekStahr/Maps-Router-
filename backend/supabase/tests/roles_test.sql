-- Rechte innerhalb einer Firma (Tabelle in docs/ARCHITECTURE.md).
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

-- Firma 1: a = Verwaltung, b und c = Techniker. Firma 2: e = Verwaltung, f = Techniker. d = Login ohne Profil.
insert into companies (id, name) values
  ('10000000-0000-4000-8000-000000000000', 'Eins'), ('20000000-0000-4000-8000-000000000000', 'Zwei');
insert into auth.users (id, email)
  select (x || '0000000-0000-4000-8000-000000000000')::uuid, x || '@test.example' from unnest(array['a','b','c','d','e','f']) x;
insert into profiles (id, company_id, display_name, role)
  select (x || '0000000-0000-4000-8000-000000000000')::uuid, (firma || '0000000-0000-4000-8000-000000000000')::uuid, upper(x), rolle
  from (values ('a','1','verwaltung'), ('b','1','techniker'), ('c','1','techniker'), ('e','2','verwaltung'), ('f','2','techniker')) v (x, firma, rolle);
update profiles set location_notice_at = now() where role = 'techniker';
insert into branches (id, company_id, name, address, lat, lng) values
  ('1b000000-0000-4000-8000-000000000000', '10000000-0000-4000-8000-000000000000', 'Filiale 1', 'x', 50, 7),
  ('2b000000-0000-4000-8000-000000000000', '20000000-0000-4000-8000-000000000000', 'Filiale 2', 'x', 50, 7);
insert into tours (id, company_id, technician_id, start_lat, start_lng) values
  ('b1000000-0000-4000-8000-000000000000', '10000000-0000-4000-8000-000000000000', 'b0000000-0000-4000-8000-000000000000', 50, 7),
  ('c1000000-0000-4000-8000-000000000000', '10000000-0000-4000-8000-000000000000', 'c0000000-0000-4000-8000-000000000000', 50, 7),
  ('f1000000-0000-4000-8000-000000000000', '20000000-0000-4000-8000-000000000000', 'f0000000-0000-4000-8000-000000000000', 50, 7);
insert into tour_stops (id, company_id, tour_id, position, label, address, lat, lng) values
  ('b2000000-0000-4000-8000-000000000000', '10000000-0000-4000-8000-000000000000', 'b1000000-0000-4000-8000-000000000000', 0, 'B0', 'x', 50, 7),
  ('b2000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000000', 'b1000000-0000-4000-8000-000000000000', 1, 'B1', 'x', 50, 7),
  ('c2000000-0000-4000-8000-000000000000', '10000000-0000-4000-8000-000000000000', 'c1000000-0000-4000-8000-000000000000', 0, 'C0', 'x', 50, 7),
  ('f2000000-0000-4000-8000-000000000000', '20000000-0000-4000-8000-000000000000', 'f1000000-0000-4000-8000-000000000000', 0, 'F0', 'x', 50, 7);

select plan(57);

-- C fährt los und sendet die Position
set local role authenticated;
set local request.jwt.claim.sub = 'c0000000-0000-4000-8000-000000000000';
update tour_stops set status = 'unterwegs' where label = 'C0';
select lives_ok($$insert into live_positions (technician_id, lat, lng) values ('c0000000-0000-4000-8000-000000000000', 50, 7)$$, 'C sendet die eigene Position');
insert into tour_day_end (tour_id, choice, branch_id) values ('c1000000-0000-4000-8000-000000000000', 'filiale', '1b000000-0000-4000-8000-000000000000');

set local role authenticated;
set local request.jwt.claim.sub = 'b0000000-0000-4000-8000-000000000000';
select results_eq('select display_name from profiles', array['B'], 'B sieht nur das eigene Profil');
select results_eq('select technician_id from tours', array['b0000000-0000-4000-8000-000000000000'::uuid], 'B sieht nur die eigene Tour');
select results_eq('select label from tour_stops order by position', array['B0', 'B1'], 'B sieht nur eigene Stopps');
select is_empty('select * from tour_day_end', 'B sieht die Feierabend-Wahl von C nicht');
select is_empty('select * from activity_events', 'B sieht keine Meldungen');
select results_eq('select technician_id from live_positions', array['c0000000-0000-4000-8000-000000000000'::uuid], 'B sieht das Auto von C');
select results_eq('select name from branches', array['Filiale 1'], 'B sieht die Filiale');

select lives_ok($$insert into tour_stops (id, tour_id, position, label, address, lat, lng) values ('b2000000-0000-4000-8000-000000000002', 'b1000000-0000-4000-8000-000000000000', 2, 'B2', 'B2', 50, 7) on conflict (id) do nothing$$, 'B fügt eigenen Stopp hinzu');
select throws_ok($$insert into tour_stops (tour_id, position, label, address, lat, lng) values ('c1000000-0000-4000-8000-000000000000', 1, 'X', 'X', 50, 7)$$, '42501', null, 'B fügt bei C nichts hinzu');
select throws_ok($$update tour_stops set address = 'X' where label = 'B0'$$, '42501', null, 'B ändert keine Adresse');
select is_empty($$update tour_stops set status = 'erledigt' where label = 'C0' returning 1$$, 'B ändert keinen Stopp von C');
select is_empty('delete from tour_stops returning 1', 'B löscht keine Stopps');
select lives_ok($$select reorder_tour_stops('b1000000-0000-4000-8000-000000000000', array['b2000000-0000-4000-8000-000000000000', 'b2000000-0000-4000-8000-000000000002', 'b2000000-0000-4000-8000-000000000001']::uuid[])$$, 'B sortiert die eigene Tour um');
select lives_ok('set constraints all immediate', 'Reihenfolge bleibt eindeutig');
select results_eq('select label from tour_stops order by position', array['B0', 'B2', 'B1'], 'Neue Reihenfolge gespeichert');
select throws_ok($$select reorder_tour_stops('b1000000-0000-4000-8000-000000000000', array['b2000000-0000-4000-8000-000000000000']::uuid[])$$, 'PT409', null, 'Unvollständige Liste wird abgelehnt');
select throws_ok($$select reorder_tour_stops('c1000000-0000-4000-8000-000000000000', array['c2000000-0000-4000-8000-000000000000']::uuid[])$$, 'PT409', null, 'B sortiert die Tour von C nicht um');
select is_empty('update tours set start_lat = 1 returning 1', 'B ändert keine Tour');
select throws_ok($$update profiles set role = 'verwaltung'$$, '42501', null, 'B macht sich nicht zur Verwaltung');
select is_empty('update live_positions set lat = 1 returning 1', 'B ändert keine fremde Position');
select is_empty($$update companies set name = 'X' returning 1$$, 'B ändert die Firma nicht');
select throws_ok($$update profiles set shift_end = '23:00'$$, '42501', null, 'B ändert seine Schicht nicht');
select results_eq($$update profiles set home_address = 'Zuhause 1', home_lat = 50.5, home_lng = 7.5, start_from = 'zuhause' returning start_from$$, array['zuhause'], 'B pflegt Zuhause und Tagesstart');
select throws_ok($$update profiles set display_name = 'X'$$, '42501', null, 'B ändert seinen Namen nicht');
select throws_ok($$update profiles set branch_id = '1b000000-0000-4000-8000-000000000000'$$, '42501', null, 'B wählt seine Filiale nicht selbst');
select throws_ok($$update profiles set break_minutes = 0$$, '42501', null, 'B ändert seine Pause nicht');
select throws_ok($$update profiles set service_minutes = 5$$, '42501', null, 'B ändert seine Einsatzdauer nicht');
select throws_ok($$update profiles set end_from = 'firma'$$, '42501', null, 'B ändert sein Tagesende nicht');
select throws_ok($$update profiles set end_branch_id = '1b000000-0000-4000-8000-000000000000'$$, '42501', null, 'B wählt seine Endfiliale nicht selbst');
select throws_ok($$update profiles set start_from = 'nirgends'$$, '23514', null, 'Tagesstart nur zuhause oder firma');
select is_empty($$update profiles set home_address = 'Fremd' where display_name = 'C' returning 1$$, 'B ändert nichts bei C');
select is_empty($$select 1 from profiles where display_name = 'C'$$, 'B liest Zuhause von C nicht');
select is_empty($$update companies set speed_camera_allowed = true returning 1$$, 'B schaltet den Blitzerwarner nicht frei');
select throws_ok($$update tour_stops set window_from = now() where label = 'B0'$$, '42501', null, 'B ändert keine Termine');
select is_empty($$update companies set service_minutes = 5 returning 1$$, 'B ändert die Einsatzdauer der Firma nicht');

set local role authenticated;
set local request.jwt.claim.sub = 'a0000000-0000-4000-8000-000000000000';
select results_eq($$update tour_stops set address = 'Neu' where label = 'C0' returning address$$, array['Neu'], 'Verwaltung ändert Adressen');
select results_eq($$update companies set phone = '1' returning phone$$, array['1'], 'Verwaltung pflegt die Firma');
select results_eq($$update companies set shift_start = '08:00', service_minutes = 50 returning service_minutes$$, array[50], 'Verwaltung stellt Arbeitszeit und Einsatzdauer ein');
select results_eq($$update tour_stops set window_from = '2026-12-23 09:00+01', window_to = '2026-12-23 11:00+01', service_minutes = 45, device = 'herd' where label = 'C0' returning device$$, array['herd'], 'Verwaltung setzt Termin, Dauer und Gerät eines Stopps');
select results_eq($$update tours set planning = 'manuell' where id = 'c1000000-0000-4000-8000-000000000000' returning planning$$, array['manuell'], 'Verwaltung stellt die Tour auf manuell');
select results_eq($$update profiles set shift_start = '06:00', shift_end = '14:00' where display_name = 'B' returning shift_end::text$$, array['14:00:00'], 'Verwaltung gibt B eine eigene Schicht');
select results_eq($$update companies set speed_camera_allowed = true returning speed_camera_allowed$$, array[true], 'Verwaltung gibt den Blitzerwarner frei');
select results_eq($$update profiles set start_from = 'zuhause', branch_id = '1b000000-0000-4000-8000-000000000000' where display_name = 'C' returning start_from$$, array['zuhause'], 'Verwaltung setzt Tagesstart und Filiale von C');
select results_eq($$update profiles set break_minutes = 45, service_minutes = 60, end_from = 'firma', end_branch_id = '1b000000-0000-4000-8000-000000000000' where display_name = 'C' returning break_minutes$$, array[45], 'Verwaltung setzt Pause, Einsatzdauer und Tagesende von C');
select throws_ok($$update profiles set end_branch_id = '2b000000-0000-4000-8000-000000000000' where display_name = 'C'$$, '23503', null, 'Endfiliale einer anderen Firma wird abgelehnt');
select results_eq($$update branches set company_label = 'Tochter GmbH', icon = 'lager', logo = 'data:image/png;base64,AAAA' where name = 'Filiale 1' returning icon$$, array['lager'], 'Verwaltung pflegt Symbol, Tochterunternehmen und Logo der Filiale');
select throws_ok($$update branches set logo = 'data:image/png;base64,' || repeat('A', 70000) where name = 'Filiale 1'$$, '23514', null, 'Zu großes Logo wird abgelehnt');
select throws_ok($$update branches set logo = 'https://example.com/logo.png' where name = 'Filiale 1'$$, '23514', null, 'Logo muss ein Bild als Data-URL sein');
select throws_ok($$update branches set icon = 'schloss' where name = 'Filiale 1'$$, '23514', null, 'Unbekanntes Symbol wird abgelehnt');
select results_eq($$update tours set end_lat = 50.1, end_lng = 8.6, end_label = 'Zuhause' where id = 'c1000000-0000-4000-8000-000000000000' returning end_label$$, array['Zuhause'], 'Verwaltung setzt den Endpunkt der Tour');
select throws_ok($$update tours set end_lat = null where id = 'c1000000-0000-4000-8000-000000000000'$$, '23514', null, 'Endpunkt nur mit beiden Koordinaten');
select throws_ok($$update profiles set branch_id = '2b000000-0000-4000-8000-000000000000' where display_name = 'C'$$, '23503', null, 'Filiale einer anderen Firma wird abgelehnt');
select results_eq($$select home_address from profiles where display_name = 'B'$$, array['Zuhause 1'], 'Verwaltung sieht Zuhause von B');
select is_empty($$delete from profiles where id = 'a0000000-0000-4000-8000-000000000000' returning 1$$, 'Verwaltung entfernt sich nicht selbst');
select results_eq($$delete from profiles where id = 'c0000000-0000-4000-8000-000000000000' returning display_name$$, array['C'], 'Verwaltung entfernt Mitarbeiter');
reset role;
select is_empty($$select 1 from auth.users where id = 'c0000000-0000-4000-8000-000000000000'$$, 'Damit ist auch der Login weg');

select * from finish();
rollback;

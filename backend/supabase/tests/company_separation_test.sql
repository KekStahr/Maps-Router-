-- Firmen sind strikt getrennt: niemand sieht, ändert oder verknüpft etwas einer anderen Firma.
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

select plan(31);

set local role anon;
select throws_ok('select * from ' || t, '42501', null, 'anon liest nicht: ' || t)
  from unnest(array['companies', 'profiles', 'tours', 'live_positions', 'activity_events']) t;

-- F (Firma 2) fährt los, sendet seine Position und fährt zur Filiale
set local role authenticated;
set local request.jwt.claim.sub = 'f0000000-0000-4000-8000-000000000000';
update tour_stops set status = 'unterwegs' where label = 'F0';
insert into live_positions (technician_id, lat, lng) values ('f0000000-0000-4000-8000-000000000000', 50, 7);
insert into tour_day_end (tour_id, choice, branch_id) values ('f1000000-0000-4000-8000-000000000000', 'filiale', '2b000000-0000-4000-8000-000000000000');
select results_eq('select technician_id from live_positions', array['f0000000-0000-4000-8000-000000000000'::uuid], 'F sieht die eigene Position');

-- Verwaltung A (Firma 1) sieht davon nichts
set local role authenticated;
set local request.jwt.claim.sub = 'a0000000-0000-4000-8000-000000000000';
select results_eq('select name from companies', array['Eins'], 'A sieht nur die eigene Firma');
select results_eq('select display_name from profiles order by 1', array['A', 'B', 'C'], 'A sieht nur eigene Mitarbeiter');
select results_eq('select name from branches', array['Filiale 1'], 'A sieht nur eigene Filialen');
select results_eq('select count(*) from tours', array[2::bigint], 'A sieht nur eigene Touren');
select results_eq('select label from tour_stops order by 1', array['B0', 'B1', 'C0'], 'A sieht nur eigene Stopps');
select is_empty('select * from tour_day_end', 'A sieht keine fremde Feierabend-Wahl');
select is_empty('select * from live_positions', 'A sieht keine fremde Position');
select is_empty('select * from activity_events', 'A sieht keine fremde Meldung');
select is_empty($$select * from tours where id = 'f1000000-0000-4000-8000-000000000000'$$, 'auch nicht mit bekannter Id');

-- und kann nichts ändern oder verknüpfen
select is_empty($$update profiles set display_name = 'X' where id = 'f0000000-0000-4000-8000-000000000000' returning 1$$, 'A ändert keine fremden Mitarbeiter');
select is_empty($$delete from profiles where id = 'f0000000-0000-4000-8000-000000000000' returning 1$$, 'A entfernt keine fremden Mitarbeiter');
select is_empty($$delete from tour_stops where id = 'f2000000-0000-4000-8000-000000000000' returning 1$$, 'A löscht keine fremden Stopps');
select throws_ok($$insert into tours (technician_id, date, start_lat, start_lng) values ('f0000000-0000-4000-8000-000000000000', '2000-01-01', 50, 7)$$, '23503', null, 'A plant keine Tour für fremde Techniker');
select throws_ok($$insert into tours (company_id, technician_id, date, start_lat, start_lng) values ('20000000-0000-4000-8000-000000000000', 'f0000000-0000-4000-8000-000000000000', '2000-01-01', 50, 7)$$, '42501', null, 'auch nicht mit fremder Firma');
select throws_ok($$insert into tour_stops (tour_id, position, label, address, lat, lng) values ('f1000000-0000-4000-8000-000000000000', 5, 'X', 'X', 50, 7)$$, '23503', null, 'A hängt keinen Stopp an fremde Touren');
select throws_ok($$insert into tour_day_end (tour_id, choice, branch_id) values ('b1000000-0000-4000-8000-000000000000', 'filiale', '2b000000-0000-4000-8000-000000000000')$$, '23503', null, 'Keine fremde Filiale als Ziel');
select throws_ok($$update profiles set company_id = '20000000-0000-4000-8000-000000000000'$$, '42501', null, 'Niemand wechselt die Firma');
select throws_ok($$insert into profiles (id, company_id, display_name, role) values ('d0000000-0000-4000-8000-000000000000', '10000000-0000-4000-8000-000000000000', 'D', 'techniker')$$, '42501', null, 'Profile entstehen nur per Einladung');
select throws_ok($$insert into companies (name) values ('Drei')$$, '42501', null, 'Die App legt keine Firmen an');
select throws_ok($$insert into activity_events (company_id, technician_id, kind) values ('10000000-0000-4000-8000-000000000000', 'b0000000-0000-4000-8000-000000000000', 'tour-start')$$, '42501', null, 'Niemand fälscht Meldungen');

-- Kollegen in anderer Firma, Login ohne Profil
set local role authenticated;
set local request.jwt.claim.sub = 'b0000000-0000-4000-8000-000000000000';
select is_empty('select * from live_positions', 'Techniker B sieht das Auto von F nicht');
set local role authenticated;
set local request.jwt.claim.sub = 'd0000000-0000-4000-8000-000000000000';
select is_empty('select * from companies', 'Ohne Profil keine Firma');
select is_empty('select * from live_positions', 'Ohne Profil keine Positionen');

set local role authenticated;
set local request.jwt.claim.sub = 'e0000000-0000-4000-8000-000000000000';
select isnt_empty('select * from live_positions', 'Verwaltung E sieht das Auto von F');
select results_eq('select kind from activity_events order by id', array['tour-start', 'zur-filiale'], 'Verwaltung E sieht die Meldungen von F');

select * from finish();
rollback;

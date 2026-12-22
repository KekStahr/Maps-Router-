-- Härtung: Längen, Zeitwerte, Logo-Formate, letzte Verwaltung, Etage, Kundendaten, Rechte auf Trigger-Funktionen.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

-- Firma 1: a = Verwaltung (einzige), b und c = Techniker. Firma 2: e und f = Verwaltung.
insert into companies (id, name) values
  ('10000000-0000-4000-8000-000000000000', 'Eins'), ('20000000-0000-4000-8000-000000000000', 'Zwei');
insert into auth.users (id, email)
  select (x || '0000000-0000-4000-8000-000000000000')::uuid, x || '@test.example' from unnest(array['a','b','c','e','f']) x;
insert into profiles (id, company_id, display_name, role)
  select (x || '0000000-0000-4000-8000-000000000000')::uuid, (firma || '0000000-0000-4000-8000-000000000000')::uuid, upper(x), rolle
  from (values ('a','1','verwaltung'), ('b','1','techniker'), ('c','1','techniker'), ('e','2','verwaltung'), ('f','2','verwaltung')) v (x, firma, rolle);
update profiles set location_notice_at = now() where role = 'techniker';
insert into branches (id, company_id, name, address, lat, lng) values
  ('1b000000-0000-4000-8000-000000000000', '10000000-0000-4000-8000-000000000000', 'Filiale 1', 'x', 50, 7);
insert into tours (id, company_id, technician_id, start_lat, start_lng) values
  ('b1000000-0000-4000-8000-000000000000', '10000000-0000-4000-8000-000000000000', 'b0000000-0000-4000-8000-000000000000', 50, 7),
  ('c1000000-0000-4000-8000-000000000000', '10000000-0000-4000-8000-000000000000', 'c0000000-0000-4000-8000-000000000000', 50, 7);
insert into tour_stops (id, company_id, tour_id, position, label, address, lat, lng, phone, note, floor) values
  ('b2000000-0000-4000-8000-000000000000', '10000000-0000-4000-8000-000000000000', 'b1000000-0000-4000-8000-000000000000', 0, 'B0', 'x', 50, 7, '111', 'Herd defekt', '2. OG'),
  ('c2000000-0000-4000-8000-000000000000', '10000000-0000-4000-8000-000000000000', 'c1000000-0000-4000-8000-000000000000', 0, 'C0', 'x', 50, 7, '222', 'Herzschaden', 'EG');

select plan(25);

set local role authenticated;
set local request.jwt.claim.sub = 'b0000000-0000-4000-8000-000000000000';
select results_eq($$select label || phone || note || floor from tour_stops$$, array['B0111Herd defekt2. OG'], 'Techniker sieht Name, Telefon, Info und Etage seiner eigenen Stopps');
select is_empty($$select 1 from tour_stops where label = 'C0'$$, 'Techniker sieht die Kundendaten eines Kollegen nicht');
select throws_ok($$update tour_stops set done_note = repeat('x', 2001)$$, '23514', null, 'Notiz des Technikers ist auf 2000 Zeichen begrenzt');
select throws_ok($$update tour_stops set eta_at = 'infinity'$$, '23514', null, 'Unendliche Ankunftszeit wird abgelehnt');
select throws_ok($$update tour_stops set arrived_at = '-infinity'$$, '23514', null, 'Unendliche Ankunft wird abgelehnt');
select throws_ok($$update tour_stops set floor = '3. OG'$$, '42501', null, 'Techniker ändert die Etage nicht');
select throws_ok($$update profiles set home_address = repeat('x', 501)$$, '23514', null, 'Zuhause-Adresse ist auf 500 Zeichen begrenzt');
update tour_stops set status = 'unterwegs' where label = 'B0';
select lives_ok($$insert into live_positions (technician_id, lat, lng, heading, speed_mps, updated_at) values ('b0000000-0000-4000-8000-000000000000', 50, 7, 90, 12, now() + interval '10 days')$$, 'Position wird gespeichert');
select throws_ok($$update live_positions set heading = 'NaN'$$, '23514', null, 'Richtung NaN wird abgelehnt');
select throws_ok($$update live_positions set speed_mps = 'Infinity'$$, '23514', null, 'Tempo Infinity wird abgelehnt');
select throws_ok($$update live_positions set heading = 361$$, '23514', null, 'Richtung über 360 Grad wird abgelehnt');

reset role;
select cmp_ok((select updated_at from live_positions), '<=', now() + interval '1 second', 'Zeitstempel einer neuen Position setzt der Server');
set local role authenticated;
set local request.jwt.claim.sub = 'a0000000-0000-4000-8000-000000000000';

select results_eq($$select count(*)::int from tour_stops$$, array[2], 'Verwaltung sieht die Stopps der ganzen Firma');
select results_eq($$update tour_stops set floor = '3. OG', note = repeat('k', 2000) where label = 'B0' returning floor$$, array['3. OG'], 'Verwaltung setzt Etage und Infotext');
select throws_ok($$update tour_stops set floor = repeat('x', 51)$$, '23514', null, 'Etage ist auf 50 Zeichen begrenzt');
select throws_ok($$update tour_stops set note = repeat('x', 2001)$$, '23514', null, 'Infotext ist auf 2000 Zeichen begrenzt');
select throws_ok($$update branches set logo = 'data:image/svg+xml;base64,AAAA'$$, '23514', null, 'SVG-Logo wird abgelehnt');
select lives_ok($$update branches set logo = 'data:image/webp;base64,AAAA'$$, 'WebP-Logo ist erlaubt');
select throws_ok($$update companies set device_minutes = '{"herd": -5}'$$, '23514', null, 'Negative Gerätedauer wird abgelehnt');
select throws_ok($$update companies set device_minutes = '{"herd": "viel"}'$$, '23514', null, 'Nicht numerische Gerätedauer wird abgelehnt');
select lives_ok($$update companies set device_minutes = '{"herd": 60, "sonstiges": 90}'$$, 'Gültige Gerätedauer ist erlaubt');
select throws_ok($$update profiles set role = 'techniker' where display_name = 'A'$$, 'PT409', null, 'Die letzte Verwaltung stuft sich nicht selbst herab');

set local request.jwt.claim.sub = 'e0000000-0000-4000-8000-000000000000';
select results_eq($$update profiles set role = 'techniker' where display_name = 'F' returning role$$, array['techniker'], 'Bei zwei Verwaltungen darf eine die andere herabstufen');
select throws_ok($$update profiles set role = 'techniker' where display_name = 'E'$$, 'PT409', null, 'Danach ist E die letzte Verwaltung und bleibt es');

reset role;
select is_empty($$select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'private' and p.prorettype = 'trigger'::regtype and has_function_privilege('authenticated', p.oid, 'execute')$$,
  'Trigger-Funktionen sind für Benutzer nicht ausführbar');

select * from finish();
rollback;

-- Kunde nicht erreicht: Rechte, Freigaben der Verwaltung, Reihenfolge nach "später", Meldungen ans Büro.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

-- Firma 1: a = Verwaltung, b und c = Techniker. Firma 2: f = Techniker.
insert into companies (id, name) values
  ('10000000-0000-4000-8000-000000000000', 'Eins'), ('20000000-0000-4000-8000-000000000000', 'Zwei');
insert into auth.users (id, email)
  select (x || '0000000-0000-4000-8000-000000000000')::uuid, x || '@test.example' from unnest(array['a','b','c','f']) x;
insert into profiles (id, company_id, display_name, role)
  select (x || '0000000-0000-4000-8000-000000000000')::uuid, (firma || '0000000-0000-4000-8000-000000000000')::uuid, upper(x), rolle
  from (values ('a','1','verwaltung'), ('b','1','techniker'), ('c','1','techniker'), ('f','2','techniker')) v (x, firma, rolle);
insert into branches (id, company_id, name, address, lat, lng) values
  ('1b000000-0000-4000-8000-000000000000', '10000000-0000-4000-8000-000000000000', 'Filiale 1', 'x', 50, 7);
insert into tours (id, company_id, technician_id, start_lat, start_lng) values
  ('b1000000-0000-4000-8000-000000000000', '10000000-0000-4000-8000-000000000000', 'b0000000-0000-4000-8000-000000000000', 50, 7),
  ('f1000000-0000-4000-8000-000000000000', '20000000-0000-4000-8000-000000000000', 'f0000000-0000-4000-8000-000000000000', 50, 7);
insert into tour_stops (id, company_id, tour_id, position, label, address, lat, lng)
  select ('b200000' || i || '-0000-4000-8000-000000000000')::uuid, '10000000-0000-4000-8000-000000000000',
         'b1000000-0000-4000-8000-000000000000', i, 'B' || i, 'x', 50, 7
  from generate_series(0, 3) i;
insert into tour_stops (id, company_id, tour_id, position, label, address, lat, lng) values
  ('f2000000-0000-4000-8000-000000000000', '20000000-0000-4000-8000-000000000000', 'f1000000-0000-4000-8000-000000000000', 0, 'F0', 'x', 50, 7);

select plan(28);
create function pg_temp.order_b() returns text language sql as $$
  select string_agg(label, ',' order by position) from tour_stops where tour_id = 'b1000000-0000-4000-8000-000000000000' $$;
create function pg_temp.kinds() returns text language sql as $$
  select string_agg(kind || ':' || detail, ',' order by id) from activity_events $$;

set local role authenticated;
set local request.jwt.claim.sub = 'b0000000-0000-4000-8000-000000000000';
select throws_ok($$update tour_stops set attempts = 5 where label = 'B0'$$, '42501', null, 'Techniker setzt Versuche nicht direkt');
select throws_ok($$update tour_stops set outcome_note = 'x' where label = 'B0'$$, '42501', null, 'Techniker setzt die Notiz nicht direkt');
select throws_ok($$update tour_stops set status = 'uebersprungen' where label = 'B0'$$, '42501', null, 'Überspringen geht nicht an der Freigabe vorbei');
select throws_ok($$update tour_stops set status = 'nicht-erreicht' where label = 'B0'$$, '42501', null, 'Auch "nicht erreicht" nur über die Funktion');
select throws_ok($$select report_stop_unreachable('b2000000-0000-4000-8000-000000000000', 'weg')$$, '22023', null, 'Unbekannte Aktion wird abgelehnt');

-- Melden: Stopp bleibt an seinem Platz.
update tour_stops set status = 'unterwegs' where label = 'B0';
select lives_ok($$select report_stop_unreachable('b2000000-0000-4000-8000-000000000000', 'melden', 'Klingel kaputt')$$, 'Melden geht');
select results_eq($$select status || attempts || outcome_note from tour_stops where label = 'B0'$$, array['nicht-erreicht1Klingel kaputt'], 'Melden: Status, Versuch und Notiz');
select isnt((select last_unreachable_at from tour_stops where label = 'B0'), null, 'Zeitpunkt gespeichert');
select is(pg_temp.order_b(), 'B0,B1,B2,B3', 'Melden ändert die Reihenfolge nicht');

-- Später: ans Ende, wieder offen.
select lives_ok($$select report_stop_unreachable('b2000000-0000-4000-8000-000000000000', 'spaeter')$$, 'Später geht');
select is(pg_temp.order_b(), 'B1,B2,B3,B0', 'Später: Stopp ans Ende, die anderen rücken auf');
select results_eq($$select position from tour_stops where tour_id = 'b1000000-0000-4000-8000-000000000000' order by position$$,
  array[0, 1, 2, 3], 'Positionen bleiben lückenlos');
select results_eq($$select status || attempts || coalesce(outcome_note, '-') from tour_stops where label = 'B0'$$, array['offen2-'], 'Später: offen, zweiter Versuch, Notiz ersetzt');

-- Überspringen.
select throws_ok($$select report_stop_unreachable('99999999-0000-4000-8000-000000000000', 'melden')$$, '42501', null, 'Unbekannter Stopp wird abgelehnt');
select lives_ok($$select report_stop_unreachable('b2000002-0000-4000-8000-000000000000', 'ueberspringen')$$, 'Überspringen geht');
select is((select status from tour_stops where label = 'B2'), 'uebersprungen', 'Überspringen: Status');

-- Erledigt bleibt erledigt.
update tour_stops set status = 'erledigt' where label = 'B1';
select throws_ok($$select report_stop_unreachable('b2000001-0000-4000-8000-000000000000', 'melden')$$, 'PT409', null, 'Erledigter Stopp wird nicht gemeldet');

-- Fremde Stopps: anderer Techniker derselben Firma, andere Firma.
set local request.jwt.claim.sub = 'c0000000-0000-4000-8000-000000000000';
select throws_ok($$select report_stop_unreachable('b2000003-0000-4000-8000-000000000000', 'melden')$$, '42501', null, 'Kollege meldet nicht für fremde Tour');
set local request.jwt.claim.sub = 'f0000000-0000-4000-8000-000000000000';
select throws_ok($$select report_stop_unreachable('b2000003-0000-4000-8000-000000000000', 'melden')$$, '42501', null, 'Andere Firma meldet nicht');

-- Verwaltung: Freigaben abschalten, zurücksetzen.
set local request.jwt.claim.sub = 'a0000000-0000-4000-8000-000000000000';
update companies set tech_may_retry = false, tech_may_skip = false, office_phone = '0221 123';
select results_eq($$update branches set phone = '0221 9' returning phone$$, array['0221 9'], 'Verwaltung pflegt Telefon der Filiale');
select results_eq($$select office_phone from companies$$, array['0221 123'], 'Verwaltung pflegt Büro-Telefon');
select throws_ok($$update companies set office_phone = repeat('1', 41)$$, '23514', null, 'Büro-Telefon ist begrenzt');
select throws_ok($$select report_stop_unreachable('b2000003-0000-4000-8000-000000000000', 'melden')$$, '42501', null, 'Verwaltung ist nicht der Techniker der Tour');
select results_eq($$update tour_stops set status = 'offen' where label = 'B2' returning status$$, array['offen'], 'Verwaltung setzt übersprungenen Stopp zurück');

set local request.jwt.claim.sub = 'b0000000-0000-4000-8000-000000000000';
select throws_ok($$select report_stop_unreachable('b2000003-0000-4000-8000-000000000000', 'spaeter')$$, '42501', 'Das hat die Verwaltung nicht freigegeben.', 'Später ohne Freigabe abgelehnt');
select throws_ok($$select report_stop_unreachable('b2000003-0000-4000-8000-000000000000', 'ueberspringen')$$, '42501', 'Das hat die Verwaltung nicht freigegeben.', 'Überspringen ohne Freigabe abgelehnt');
select lives_ok($$select report_stop_unreachable('b2000003-0000-4000-8000-000000000000', 'melden')$$, 'Melden geht immer');

reset role;
select is(pg_temp.kinds(),
  'tour-start:B0,kunde-nicht-erreicht:B0,kunde-nicht-erreicht:B0,stopp-spaeter:B0,kunde-nicht-erreicht:B2,stopp-uebersprungen:B2,kunde-nicht-erreicht:B3',
  'Meldungen ans Büro in der richtigen Reihenfolge');

select * from finish();
rollback;

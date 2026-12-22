-- Ein ganzer Arbeitstag: welche Meldungen das Büro bekommt und wann die Position an oder aus ist.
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

select plan(30);
create function pg_temp.send() returns text language sql as $$
  select $q$insert into live_positions (technician_id, lat, lng) values ('b0000000-0000-4000-8000-000000000000', 50, 7)
    on conflict (technician_id) do update set lat = excluded.lat, lng = excluded.lng$q$ $$;
create function pg_temp.position_on() returns boolean language sql as $$
  select lat is not null from live_positions where technician_id = 'b0000000-0000-4000-8000-000000000000' $$;

set local role authenticated;
set local request.jwt.claim.sub = 'b0000000-0000-4000-8000-000000000000';
select throws_ok(pg_temp.send(), '42501', null, 'Vor dem Losfahren keine Position');
update tour_stops set status = 'unterwegs' where label = 'B0';
select throws_ok(pg_temp.send(), '42501', null, 'Ohne bestätigten Standort-Hinweis keine Position');
select confirm_location_notice();
select isnt(location_notice_at, null, 'Bestätigung mit Zeitpunkt gespeichert') from profiles where display_name = 'B';
select lives_ok(pg_temp.send(), 'Ab dem Losfahren Position an');
update tour_stops set arrived_at = now() where label = 'B0';
update tour_stops set status = 'erledigt', done_note = 'Kunde nicht da' where label = 'B0';
select lives_ok($$select update_stop_etas('b1000000-0000-4000-8000-000000000000', '[{"id":"b2000000-0000-4000-8000-000000000001","eta_at":"2026-01-01T10:00:00Z"}]')$$, 'B meldet Ankunftszeiten');
select update_stop_etas('b1000000-0000-4000-8000-000000000000', '[{"id":"b2000000-0000-4000-8000-000000000001","eta_at":"2026-01-01T10:30:00Z"}]');
select results_eq($$select eta_at - planned_at from tour_stops where label = 'B1'$$, array['30 minutes'::interval], 'Erste Schätzung bleibt als Vergleich');
update tour_stops set status = 'unterwegs' where label = 'B1';
update tour_stops set status = 'erledigt' where label = 'B1';
select lives_ok($$update live_positions set lat = null, lng = null, paused_at = now()$$, 'B macht Pause');
select throws_ok($$update live_positions set lat = 50, lng = 7$$, '23514', null, 'In der Pause kein Ort');
select lives_ok($$update live_positions set lat = 50, lng = 7, paused_at = null$$, 'Pause vorbei, Position wieder an');
select ok(pg_temp.position_on(), 'Bis zur Feierabend-Wahl Position an');
update live_positions set lat = null, lng = null, paused_at = now();

-- Nach Hause: Position sofort aus, und sie bleibt aus
select lives_ok($$insert into tour_day_end (tour_id, choice) values ('b1000000-0000-4000-8000-000000000000', 'nach-hause')$$, 'B wählt Nach Hause');
select ok(not pg_temp.position_on(), 'Position ist sofort aus');
select is(paused_at, null, 'Feierabend beendet auch die Pause') from live_positions;
select throws_ok(pg_temp.send(), '42501', null, 'Auf dem Heimweg nimmt die Datenbank keine Position an');
select lives_ok($$update live_positions set lat = null, lng = null$$, 'Ausschalten geht immer');
select throws_ok($$update tour_day_end set arrived_at = now()$$, '23514', null, 'Ankunft zu Hause wird nie gespeichert');

-- Abends doch noch ein Kunde
insert into tour_stops (tour_id, position, label, address, lat, lng) values ('b1000000-0000-4000-8000-000000000000', 2, 'B2', 'x', 50, 7);
select throws_ok(pg_temp.send(), '42501', null, 'Neuer Stopp allein schaltet nichts an');
update tour_stops set status = 'unterwegs' where label = 'B2';
select is_empty('select * from tour_day_end', 'Losfahren hebt den Feierabend auf');
select lives_ok(pg_temp.send(), 'Position wieder an');
update tour_stops set status = 'erledigt' where label = 'B2';

-- Zurück zur Filiale: Position bis zur Ankunft
insert into tour_day_end (tour_id, choice, branch_id) values ('b1000000-0000-4000-8000-000000000000', 'filiale', '1b000000-0000-4000-8000-000000000000');
select lives_ok(pg_temp.send(), 'Auf dem Weg zur Filiale Position an');
update tour_day_end set arrived_at = now();
select ok(not pg_temp.position_on(), 'An der Filiale ist die Position aus');
select throws_ok(pg_temp.send(), '42501', null, 'und bleibt aus');

set local role authenticated;
set local request.jwt.claim.sub = 'a0000000-0000-4000-8000-000000000000';
select results_eq('select kind, detail from activity_events order by id', $$values
  ('tour-start', 'B0'), ('angekommen-kunde', 'B0'), ('faehrt-zu-kunde', 'B1'), ('nach-hause', 'B1'),
  ('tour-start', 'B2'), ('zur-filiale', 'Filiale 1'), ('angekommen-filiale', 'Filiale 1')$$, 'Das Büro bekommt genau diese Meldungen');
select results_eq($$select done_note from tour_stops where label = 'B0'$$, array['Kunde nicht da'], 'Das Büro sieht die Notiz');

-- Firma im Login-Token
reset role;
select is(custom_access_token_hook('{"user_id":"b0000000-0000-4000-8000-000000000000","claims":{"sub":"b"}}') -> 'claims',
  '{"sub":"b","company_id":"10000000-0000-4000-8000-000000000000"}'::jsonb, 'Token enthält die Firma');
select is(custom_access_token_hook('{"user_id":"d0000000-0000-4000-8000-000000000000","claims":{}}') -> 'claims' -> 'company_id',
  'null'::jsonb, 'Ohne Profil keine Firma');

-- Aufräumen nach Ablauf der Frist
select is((select location_notice_at from profiles where display_name = 'C'), null, 'B bestätigt nicht für C');
update activity_events set created_at = now() - interval '31 days' where kind = 'tour-start';
update tours set date = current_date - 31 where id = 'b1000000-0000-4000-8000-000000000000';
select private.delete_old_activity();
select results_eq('select count(*) from activity_events', array[5::bigint], 'Alte Meldungen sind weg, neue bleiben');
select is_empty('select 1 from tour_stops where arrived_at is not null or eta_at is not null', 'Alte Ankunftszeiten sind weg');
select is_empty('select 1 from tour_day_end where arrived_at is not null', 'Alte Ankunft an der Filiale ist weg');

select * from finish();
rollback;

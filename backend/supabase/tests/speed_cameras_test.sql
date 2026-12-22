-- Blitzer-Meldungen: sichtbar für alle freigegebenen Techniker, ohne Firma oder Person.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

-- Firma 1: a = Verwaltung, b und c = Techniker. Firma 2: f = Techniker. Firma 3 (nicht freigegeben): 9 = Techniker.
insert into companies (id, name, speed_camera_allowed) values
  ('10000000-0000-4000-8000-000000000000', 'Eins', true), ('20000000-0000-4000-8000-000000000000', 'Zwei', true),
  ('30000000-0000-4000-8000-000000000000', 'Drei', false);
insert into auth.users (id, email)
  select (x || '0000000-0000-4000-8000-000000000000')::uuid, x || '@test.example' from unnest(array['a','b','c','f','9']) x;
insert into profiles (id, company_id, display_name, role)
  select (x || '0000000-0000-4000-8000-000000000000')::uuid, (firma || '0000000-0000-4000-8000-000000000000')::uuid, upper(x), rolle
  from (values ('a','1','verwaltung'), ('b','1','techniker'), ('c','1','techniker'), ('f','2','techniker'), ('9','3','techniker')) v (x, firma, rolle);
-- Alte und ferne Meldungen direkt (als Besitzer) eintragen. Mittelpunkt der Entfernungen: 50.10 / 7.12 (1 Grad Länge = ca. 71 km).
insert into speed_camera_reports (id, kind, lat, lng, created_at, reported_by) values
  ('a0000000-0000-4000-8000-000000000001', 'mobil', 50.10, 7.10, now() - interval '30 hours', 'c0000000-0000-4000-8000-000000000000'),
  ('a0000000-0000-4000-8000-000000000002', 'fest', 50.10, 7.12, now() - interval '400 days', 'c0000000-0000-4000-8000-000000000000'),
  ('a0000000-0000-4000-8000-000000000003', 'fest', 50.10, 7.22, now(), 'c0000000-0000-4000-8000-000000000000'),
  ('a0000000-0000-4000-8000-000000000004', 'fest', 50.10, 7.32, now(), 'c0000000-0000-4000-8000-000000000000'),
  ('a0000000-0000-4000-8000-000000000005', 'fest', 50.10, 7.57, now(), 'c0000000-0000-4000-8000-000000000000');

select plan(20);

set local role authenticated;
set local request.jwt.claim.sub = 'b0000000-0000-4000-8000-000000000000';
select lives_ok($$select report_speed_camera('mobil', 50.00, 7.00)$$, 'Techniker meldet einen mobilen Blitzer');
select throws_ok($$select report_speed_camera('mobil', 50.00001, 7.00001)$$, 'PT409', null, 'Gleiche Art innerhalb 30 m wird abgelehnt');
select lives_ok($$select report_speed_camera('fest', 50.00001, 7.00001)$$, 'Andere Art am selben Ort ist erlaubt');
select throws_ok($$select report_speed_camera('laser', 50.5, 7.5)$$, '23514', null, 'Unbekannte Art wird abgelehnt');
select throws_ok($$select * from speed_camera_reports$$, '42501', null, 'Tabelle ist direkt nicht lesbar');
select throws_ok($$insert into speed_camera_reports (kind, lat, lng) values ('fest', 50, 7)$$, '42501', null, 'Tabelle ist direkt nicht beschreibbar');
select results_eq($$select kind from speed_cameras_near(50.00, 7.00, 5000) where own order by kind$$, array['fest', 'mobil'], 'Eigene Meldungen sind als own markiert');

set local request.jwt.claim.sub = 'f0000000-0000-4000-8000-000000000000';
select results_eq($$select count(*)::int from speed_cameras_near(50.00, 7.00, 5000)$$, array[2], 'Techniker einer anderen Firma sieht die Meldungen');
select results_eq($$select count(*)::int from speed_cameras_near(50.00, 7.00, 5000) where own$$, array[0], 'Fremde Meldungen sind nicht own');
select is_empty($$select 1 from pg_proc p where p.proname = 'speed_cameras_near' and pg_get_function_result(p.oid) like '%reported_by%'$$, 'Die Funktion gibt reported_by nicht zurück');
select is(delete_speed_camera_report((select id from speed_cameras_near(50.00, 7.00, 5000) limit 1)), false, 'Fremde Meldung lässt sich nicht löschen');
select results_eq($$select count(*)::int from speed_cameras_near(50.10, 7.11, 1000)$$, array[0], 'Mobile nach 8 Stunden und feste nach 365 Tagen sind ausgeblendet');
select results_eq($$select count(*)::int from speed_cameras_near(50.10, 7.215, 1)$$, array[1], 'Radius wird auf mindestens 1000 m angehoben');
select results_eq($$select count(*)::int from speed_cameras_near(50.10, 7.12, 1000000)$$, array[4], 'Radius wird auf höchstens 25000 m begrenzt (a5 liegt 32 km weg)');

set local request.jwt.claim.sub = 'a0000000-0000-4000-8000-000000000000';
select throws_ok($$select report_speed_camera('fest', 51, 8)$$, '42501', null, 'Verwaltung darf nicht melden');

set local request.jwt.claim.sub = '90000000-0000-4000-8000-000000000000';
select throws_ok($$select report_speed_camera('fest', 51, 8)$$, '42501', null, 'Firma ohne Freigabe darf nicht melden');
select is_empty($$select * from speed_cameras_near(50.00, 7.00, 5000)$$, 'Firma ohne Freigabe sieht nichts');

set local request.jwt.claim.sub = 'b0000000-0000-4000-8000-000000000000';
select is(delete_speed_camera_report((select id from speed_cameras_near(50.00, 7.00, 5000) where own limit 1)), true, 'Eigene Meldung lässt sich löschen');

-- C hat schon 3 Meldungen der letzten 24 Stunden, 17 weitere füllen das Limit von 20.
reset role;
insert into speed_camera_reports (kind, lat, lng, reported_by)
  select 'fest', 40 + i * 0.01, 5, 'c0000000-0000-4000-8000-000000000000' from generate_series(1, 17) i;
set local role authenticated;
set local request.jwt.claim.sub = 'c0000000-0000-4000-8000-000000000000';
select throws_ok($$select report_speed_camera('fest', 52, 9)$$, 'PT429', null, 'Mehr als 20 Meldungen in 24 Stunden werden abgelehnt');

reset role;
select private.delete_old_speed_cameras();
select results_eq($$select count(*)::int from speed_camera_reports where id in ('a0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000002')$$, array[0], 'Aufräumen löscht abgelaufene Meldungen');

select * from finish();
rollback;

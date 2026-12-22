-- Kunde nicht erreicht: später nochmal, überspringen oder nur melden. Telefonnummern fürs Büro und die Filialen.
-- Nur Ergänzungen: alte Apps schreiben weiter 'offen' / 'unterwegs' / 'erledigt' und sehen die neuen Spalten nicht.

alter table public.tour_stops drop constraint tour_stops_status_check;
alter table public.tour_stops add constraint tour_stops_status_check
  check (status in ('offen', 'unterwegs', 'erledigt', 'nicht-erreicht', 'uebersprungen'));
alter table public.tour_stops
  add column attempts integer not null default 0 check (attempts >= 0),
  add column last_unreachable_at timestamptz
    check (last_unreachable_at between timestamptz '2000-01-01 00:00+00' and timestamptz '2100-01-01 00:00+00'),
  add column outcome_note text check (char_length(outcome_note) <= 500);

-- Was Techniker selbst dürfen, legt die Verwaltung fest. Standard: beides erlaubt.
alter table public.companies
  add column office_phone text check (char_length(office_phone) <= 40),
  add column tech_may_retry boolean not null default true,
  add column tech_may_skip boolean not null default true;
grant update (office_phone, tech_may_retry, tech_may_skip) on public.companies to authenticated;

-- Die Verwaltung hat schon Schreibrechte auf die ganze Tabelle (Regel in …300_branches).
alter table public.branches add column phone text check (char_length(phone) <= 40);

alter table public.activity_events drop constraint activity_events_kind_check;
alter table public.activity_events add constraint activity_events_kind_check check (kind in (
  'tour-start', 'faehrt-zu-kunde', 'angekommen-kunde', 'nach-hause', 'zur-filiale', 'angekommen-filiale',
  'kunde-nicht-erreicht', 'stopp-uebersprungen', 'stopp-spaeter'
));

-- Wie bisher: Techniker ändern direkt nur den Fortschritt. Neu: die beiden neuen Zustände und die Zähler
-- setzen sie nur über report_stop_unreachable, sonst ginge die Freigabe der Verwaltung verloren.
-- Diese Funktion läuft als Eigentümer (current_user ist dann nicht 'authenticated') und kommt hier durch.
create or replace function private.guard_stop_update() returns trigger
language plpgsql set search_path = ''
as $$
declare
  allowed constant text[] := array['status', 'position', 'arrived_at', 'eta_at', 'done_note'];
begin
  if current_user = 'authenticated'
    and (select auth.uid()) is not null
    and (select private.managed_company_id()) is null
  then
    if to_jsonb(new) - allowed is distinct from to_jsonb(old) - allowed then
      raise exception 'Techniker dürfen nur den Fortschritt ändern' using errcode = '42501';
    end if;
    if new.status is distinct from old.status and new.status in ('nicht-erreicht', 'uebersprungen') then
      raise exception 'Nur über "Kunde nicht erreicht"' using errcode = '42501';
    end if;
  end if;
  new.planned_at := coalesce(old.planned_at, new.eta_at);
  return new;
end;
$$;
revoke execute on function private.guard_stop_update() from public, anon, authenticated;

create function public.report_stop_unreachable(p_stop_id uuid, p_action text, p_note text default null)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  s public.tour_stops;
  c public.companies;
begin
  if p_action is null or p_action not in ('spaeter', 'ueberspringen', 'melden') then
    raise exception 'Unbekannte Aktion' using errcode = '22023';
  end if;
  select * into s from public.tour_stops where id = p_stop_id for update;
  -- Fremde Stopps sehen genauso aus wie fehlende: niemand erfährt, dass es sie gibt.
  if not found or not private.owns_tour(s.tour_id) then
    raise exception 'Stopp nicht gefunden' using errcode = '42501';
  end if;
  if s.status = 'erledigt' then
    raise exception 'Stopp ist schon erledigt' using errcode = 'PT409';
  end if;
  select * into c from public.companies where id = s.company_id;
  if (p_action = 'spaeter' and not c.tech_may_retry) or (p_action = 'ueberspringen' and not c.tech_may_skip) then
    raise exception 'Das hat die Verwaltung nicht freigegeben.' using errcode = '42501';
  end if;

  update public.tour_stops
    set attempts = attempts + 1, last_unreachable_at = now(), outcome_note = p_note,
        status = case p_action when 'melden' then 'nicht-erreicht' when 'spaeter' then 'offen' else 'uebersprungen' end
    where id = p_stop_id;
  perform private.log_activity(s.tour_id, 'kunde-nicht-erreicht', s.label);

  if p_action = 'spaeter' then
    -- Ans Ende, die anderen rücken auf. Die Eindeutigkeit der Position wird erst am Ende geprüft.
    update public.tour_stops t set position = o.pos
      from (
        select id, (row_number() over (order by id = p_stop_id, position) - 1)::int as pos
        from public.tour_stops where tour_id = s.tour_id
      ) o
      where t.id = o.id and t.position <> o.pos;
    perform private.log_activity(s.tour_id, 'stopp-spaeter', s.label);
  elsif p_action = 'ueberspringen' then
    perform private.log_activity(s.tour_id, 'stopp-uebersprungen', s.label);
  end if;
end;
$$;
revoke execute on function public.report_stop_unreachable(uuid, text, text) from public, anon;
grant execute on function public.report_stop_unreachable(uuid, text, text) to authenticated, service_role;

-- Wann das Büro eine Meldung bekommt und wann die Position ausgeht.
create function private.on_stop_progress() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  restarted boolean;
  first_stop boolean;
begin
  if new.status = 'unterwegs' and old.status <> 'unterwegs' then
    -- Doch noch ein Kunde nach Feierabend: die Wahl gilt nicht mehr, die Position darf wieder an.
    delete from public.tour_day_end where tour_id = new.tour_id;
    restarted := found;
    first_stop := not exists (
      select 1 from public.tour_stops where tour_id = new.tour_id and id <> new.id and status <> 'offen'
    );
    perform private.log_activity(
      new.tour_id, case when restarted or first_stop then 'tour-start' else 'faehrt-zu-kunde' end, new.label
    );
  end if;
  if new.arrived_at is not null and old.arrived_at is null then
    perform private.log_activity(new.tour_id, 'angekommen-kunde', new.label);
  end if;
  return null;
end;
$$;
create trigger tour_stops_activity after update of status, arrived_at on public.tour_stops
  for each row execute function private.on_stop_progress();

create function private.on_day_end() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  branch_name text := (select name from public.branches where id = new.branch_id);
begin
  if tg_op = 'INSERT' or (new.choice, new.branch_id) is distinct from (old.choice, old.branch_id) then
    if new.choice = 'nach-hause' then
      perform private.log_activity(new.tour_id, 'nach-hause', (
        select label from public.tour_stops
        where tour_id = new.tour_id and status = 'erledigt' order by position desc limit 1
      ));
      perform private.position_off(new.tour_id);
    else
      perform private.log_activity(new.tour_id, 'zur-filiale', branch_name);
    end if;
  end if;
  if new.arrived_at is not null and (tg_op = 'INSERT' or old.arrived_at is null) then
    perform private.log_activity(new.tour_id, 'angekommen-filiale', branch_name);
    perform private.position_off(new.tour_id);
  end if;
  return null;
end;
$$;
create trigger tour_day_end_activity after insert or update on public.tour_day_end
  for each row execute function private.on_day_end();

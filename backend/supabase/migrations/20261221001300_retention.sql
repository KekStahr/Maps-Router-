-- Keine Langzeit-Aufzeichnung der Mitarbeiter: Meldungen und Ankunftszeiten nach Ablauf der Frist der Firma löschen.
create function private.delete_old_activity() returns void
language sql set search_path = ''
as $$
  delete from public.activity_events e using public.companies c
    where c.id = e.company_id and e.created_at < now() - make_interval(days => c.activity_retention_days);
  update public.tour_stops s set arrived_at = null, eta_at = null
    from public.tours t, public.companies c
    where t.id = s.tour_id and c.id = t.company_id
      and t.date < current_date - c.activity_retention_days
      and (s.arrived_at is not null or s.eta_at is not null);
  update public.tour_day_end d set arrived_at = null
    from public.tours t, public.companies c
    where t.id = d.tour_id and c.id = t.company_id
      and t.date < current_date - c.activity_retention_days and d.arrived_at is not null;
$$;
revoke execute on function private.delete_old_activity() from public;

-- Jede Nacht. pg_cron gibt es bei Supabase, aber nicht in den lokalen Tests.
do $$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron;
    perform cron.schedule('delete-old-activity', '15 2 * * *', 'select private.delete_old_activity()');
  else
    raise warning 'pg_cron fehlt: alte Meldungen werden nicht automatisch gelöscht';
  end if;
end;
$$;

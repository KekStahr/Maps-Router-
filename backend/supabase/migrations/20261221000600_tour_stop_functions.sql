-- Aufrufe der Apps für mehrere Stopps auf einmal. Sie laufen mit den Rechten des Aufrufers (RLS gilt).

-- Neue Reihenfolge nach /optimize in einem Schritt speichern.
create function public.reorder_tour_stops(p_tour_id uuid, p_stop_ids uuid[]) returns void
language plpgsql set search_path = ''
as $$
declare
  changed integer;
begin
  update public.tour_stops s
    set position = o.ord - 1
    from unnest(p_stop_ids) with ordinality as o (id, ord)
    where s.id = o.id and s.tour_id = p_tour_id;
  get diagnostics changed = row_count;
  -- Fehlt ein Stopp (z. B. gerade vom Büro ergänzt), nichts speichern: Aufrufer bekommt HTTP 409,
  -- lädt neu und rechnet neu.
  if changed <> cardinality(p_stop_ids)
    or changed <> (select count(*) from public.tour_stops where tour_id = p_tour_id)
  then
    raise exception 'Die Stoppliste hat sich geändert' using errcode = 'PT409';
  end if;
end;
$$;

-- Ankunftszeiten vom Handy: [{ "id": "...", "eta_at": "2026-12-21T13:35:00Z" }]
create function public.update_stop_etas(p_tour_id uuid, p_etas jsonb) returns void
language sql set search_path = ''
as $$
  update public.tour_stops s
    set eta_at = e.eta_at
    from jsonb_to_recordset(p_etas) as e (id uuid, eta_at timestamptz)
    where s.id = e.id and s.tour_id = p_tour_id and s.status <> 'erledigt';
$$;

revoke execute on function public.reorder_tour_stops(uuid, uuid[]), public.update_stop_etas(uuid, jsonb)
  from public, anon;
grant execute on function public.reorder_tour_stops(uuid, uuid[]), public.update_stop_etas(uuid, jsonb)
  to authenticated, service_role;

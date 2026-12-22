-- Änderungen live an App und Web schicken. Für neue und geänderte Zeilen gilt RLS.
-- Gelöschte Zeilen meldet Realtime OHNE Rechteprüfung an alle, auch an andere Firmen: darum abgeschaltet.
-- Gelöschte Stopps kommen als Änderung der Tour an (private.touch_tour).
alter publication supabase_realtime set (publish = 'insert, update');
alter publication supabase_realtime
  add table public.live_positions, public.tours, public.activity_events;

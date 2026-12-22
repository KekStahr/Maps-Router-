import { todayInBerlin } from "@maps/backend-client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useServices } from "../../services/services";
import type { ActivityEvent } from "./activityText";

const LIMIT = 50;

/** Verlauf von heute (neueste zuerst) und Ereignisse, die erst nach dem Laden der Seite eintreffen. */
export function useActivity(onFresh: (event: ActivityEvent) => void) {
  const { supabase } = useServices();
  const [events, setEvents] = useState<readonly ActivityEvent[]>([]);
  const [error, setError] = useState(false);
  const fresh = useRef(onFresh);
  fresh.current = onFresh;
  const loadRef = useRef<() => Promise<void>>(async () => {});

  useEffect(() => {
    let alive = true;
    const load = async () => {
      const { data, error: failure } = await supabase
        .from("activity_events")
        .select("id, technician_id, kind, detail, created_at")
        .order("created_at", { ascending: false })
        .limit(LIMIT);
      if (!alive) return;
      if (failure) return setError(true);
      const today = todayInBerlin();
      setError(false);
      setEvents((data as ActivityEvent[]).filter((e) => todayInBerlin(new Date(e.created_at)) === today));
    };
    loadRef.current = load;
    const channel = supabase
      .channel("activity")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "activity_events" }, (payload) => {
        const event = payload.new as ActivityEvent;
        setEvents((current) => (current.some((e) => e.id === event.id) ? current : [event, ...current].slice(0, LIMIT)));
        fresh.current(event);
      })
      .subscribe((status) => {
        if (status === "SUBSCRIBED") void load();
      });
    return () => {
      alive = false;
      void supabase.removeChannel(channel);
    };
  }, [supabase]);

  const retry = useCallback(() => void loadRef.current(), []);
  return { events, error, retry };
}

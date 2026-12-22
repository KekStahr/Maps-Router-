import { useEffect, useMemo, useState } from "react";
import { supabase } from "../../services/supabase";
import { applyLivePayload, visibleColleagues, type Colleague, type LivePayload, type LiveRow } from "./livePositionRows";

const RECHECK_MS = 30_000;

/** Autos der Kollegen aus der eigenen Firma (die Datenbank filtert): nur Position, keine Namen. */
export function useColleagues(myId: string): Colleague[] {
  const [rows, setRows] = useState<LiveRow[]>([]);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    let alive = true;
    const loadAll = async () => {
      const { data } = await supabase.from("live_positions").select("technician_id, lat, lng, updated_at");
      if (alive && data) setRows(data as LiveRow[]);
    };
    const channel = supabase
      .channel("live_positions")
      .on("postgres_changes", { event: "*", schema: "public", table: "live_positions" }, (payload) =>
        setRows((current) => applyLivePayload(current, payload as unknown as LivePayload)),
      )
      // Nach jedem (Wieder-)Verbinden alles neu laden: dazwischen können Meldungen fehlen.
      .subscribe((status) => status === "SUBSCRIBED" && void loadAll());
    // Alte Autos verschwinden auch dann, wenn nichts Neues kommt.
    const timer = setInterval(() => setNow(Date.now()), RECHECK_MS);
    return () => {
      alive = false;
      clearInterval(timer);
      void supabase.removeChannel(channel);
    };
  }, []);

  return useMemo(() => visibleColleagues(rows, myId, now), [rows, myId, now]);
}

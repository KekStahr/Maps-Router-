import { useEffect, useState } from "react";
import type { LiveRow } from "../../data/rows";
import { useServices } from "../../services/services";
import { applyLiveChange, toLiveMap, type LiveMap } from "./applyLiveChange";

/** Alle Autos live. Erst alles laden, danach Ereignisse direkt anwenden. */
export function useLivePositions(): LiveMap {
  const { supabase } = useServices();
  const [rows, setRows] = useState<LiveMap>(new Map());

  useEffect(() => {
    let alive = true;
    let latestLoad = 0;
    const load = async () => {
      const mine = ++latestLoad;
      const { data, error } = await supabase.from("live_positions").select("*");
      if (alive && mine === latestLoad && !error) setRows(toLiveMap(data as LiveRow[]));
    };
    const channel = supabase
      .channel("live-positions")
      .on("postgres_changes", { event: "*", schema: "public", table: "live_positions" }, (payload) =>
        setRows((current) => applyLiveChange(current, payload)),
      )
      // Nach jedem (Wieder-)Verbinden neu laden: dazwischen gehen Ereignisse verloren.
      .subscribe((status) => {
        if (status === "SUBSCRIBED") void load();
      });
    return () => {
      alive = false;
      void supabase.removeChannel(channel);
    };
  }, [supabase]);

  return rows;
}

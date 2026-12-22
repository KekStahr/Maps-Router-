import { loadTours, watchTours } from "@maps/backend-client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { FullTour } from "../../data/rows";
import { useServices } from "../../services/services";

/** Heutige Touren aller Techniker, live. Ein Hook für Liste, Planer, Karte und Feierabend. */
export function useTours() {
  const { supabase } = useServices();
  const [tours, setTours] = useState<readonly FullTour[]>([]);
  const [error, setError] = useState(false);
  const latest = useRef(0);

  const reload = useCallback(async () => {
    const mine = ++latest.current;
    try {
      const loaded = (await loadTours(supabase)) as unknown as FullTour[];
      if (mine !== latest.current) return;
      setTours(loaded);
      setError(false);
    } catch {
      if (mine === latest.current) setError(true);
    }
  }, [supabase]);

  useEffect(() => {
    void reload();
    return watchTours(supabase, () => void reload());
  }, [supabase, reload]);

  return { tours, error, reload };
}

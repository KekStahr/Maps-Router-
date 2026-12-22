import { loadTours, watchTours, type TourRow } from "@maps/backend-client";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "../../services/supabase";
import { errorText } from "../../ui/errorText";

/** Die heutige Tour, live aktuell. Beim Techniker liefert die Datenbank nur die eigene. */
export function useTour() {
  const [tour, setTour] = useState<TourRow | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /** Wirft bei Fehlern, damit Aktionen (z. B. "Losfahren") sie anzeigen können. */
  const reload = useCallback(async () => {
    const tours = await loadTours(supabase);
    setTour(tours[0] ?? null);
    setLoaded(true);
    setError(null);
  }, []);

  const firstLoad = useCallback(() => {
    setError(null);
    reload().catch((e: unknown) => setError(errorText(e)));
  }, [reload]);

  useEffect(() => {
    firstLoad();
    return watchTours(supabase, () => void reload().catch(() => undefined));
  }, [firstLoad, reload]);

  return { tour, loaded, error, reload, retry: firstLoad };
}

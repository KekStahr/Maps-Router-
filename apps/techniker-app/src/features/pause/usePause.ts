import { useCallback, useEffect, useState } from "react";
import { startSharing, stopSharing } from "../live-position/sharing";
import { supabase } from "../../services/supabase";

/**
 * Pause / private Fahrt: Das Büro sieht das Auto nicht, die Tour bleibt unverändert.
 * Der Zustand liegt in der eigenen live_positions-Zeile (paused_at) und übersteht so einen App-Neustart.
 * `refreshKey` (z. B. die Tour-Phase) lädt neu, weil die Datenbank die Pause bei Feierabend selbst beendet.
 */
export function usePause(userId: string, refreshKey: string) {
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    void supabase
      .from("live_positions")
      .select("paused_at")
      .eq("technician_id", userId)
      .maybeSingle()
      .then(({ data }) => setPaused(data?.paused_at != null));
  }, [userId, refreshKey]);

  /** Erst das Senden stoppen, dann einmal die Zeile leeren und die Pause eintragen. */
  const pause = useCallback(async () => {
    await stopSharing();
    const { error } = await supabase.from("live_positions").upsert({
      technician_id: userId,
      lat: null,
      lng: null,
      heading: null,
      speed_mps: null,
      paused_at: new Date().toISOString(),
    });
    if (error) {
      void startSharing();
      throw error;
    }
    setPaused(true);
  }, [userId]);

  const resume = useCallback(async () => {
    const { error } = await supabase.from("live_positions").update({ paused_at: null }).eq("technician_id", userId);
    if (error) throw error;
    setPaused(false);
  }, [userId]);

  return { paused, pause, resume };
}

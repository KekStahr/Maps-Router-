import type { Route } from "@maps/domain";
import { useEffect, useRef } from "react";
import { supabase } from "../../services/supabase";
import { computeStopEtas, shouldSendEtas, type StopEta } from "./etaReport";
import type { StepResult } from "./stepNavigation";

/**
 * Meldet dem Büro die Ankunftszeiten der offenen Stopps (nur beim Fahren zu einem Kunden).
 * Höchstens einmal pro Minute und nur bei mindestens 2 Minuten Verschiebung. Fehler sind hier egal.
 */
export function useEtaReporting(
  tourId: string,
  stopIds: readonly string[],
  route: Route | null,
  step: StepResult | null,
  enabled: boolean,
): void {
  const lastSentAt = useRef<number | undefined>(undefined);
  const lastSent = useRef<readonly StopEta[]>([]);

  useEffect(() => {
    if (!enabled || !route || !step) return;
    const later = route.legs.slice(1).map((leg) => leg.durationS);
    const next = computeStopEtas(Date.now(), stopIds, [step.progress.remainingDurationS, ...later]);
    if (!shouldSendEtas({ nowMs: Date.now(), lastSentAt: lastSentAt.current, lastSent: lastSent.current, next })) return;
    lastSentAt.current = Date.now();
    void supabase.rpc("update_stop_etas", { p_tour_id: tourId, p_etas: next }).then(({ error }) => {
      if (!error) lastSent.current = next;
    });
  }, [enabled, route, step, stopIds, tourId]);
}

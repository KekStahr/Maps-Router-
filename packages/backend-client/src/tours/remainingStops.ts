import type { StopRowStatus } from "./tourRows";

/** Stopps, die noch anstehen: der aktuelle zuerst (unterwegs, sonst "nicht erreicht" gemeldet), dann die offenen. */
export function remainingStops<T extends { readonly status: StopRowStatus }>(stops: readonly T[]): T[] {
  const current = (s: T) => s.status === "unterwegs" || s.status === "nicht-erreicht";
  return [...stops.filter(current), ...stops.filter((s) => s.status === "offen")];
}

/** Erledigt oder übersprungen: wird nicht mehr geplant, bleibt aber vorn in der Reihenfolge (die Datenbank will alle Stopps). */
export const isClosed = (s: { readonly status: StopRowStatus }) => s.status === "erledigt" || s.status === "uebersprungen";

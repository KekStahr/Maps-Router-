import type { StopStatus } from "@maps/domain";

/** Alle Stopps, die noch nicht erledigt sind, der gerade angefahrene zuerst. */
export function remainingStops<T extends { readonly status: StopStatus }>(stops: readonly T[]): T[] {
  return [...stops.filter((s) => s.status === "unterwegs"), ...stops.filter((s) => s.status === "offen")];
}

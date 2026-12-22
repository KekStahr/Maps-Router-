import type { LocationGate } from "./useLocationGate";

/** Erst der Datenschutz-Hinweis, dann erst die Standort-Abfrage des Systems. */
export function decideStartGate(locationNoticeAt: string | null, gate: LocationGate): "notice" | LocationGate {
  return locationNoticeAt === null ? "notice" : gate;
}

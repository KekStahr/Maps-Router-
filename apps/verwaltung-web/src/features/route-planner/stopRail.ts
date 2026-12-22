import { isClosed, type StopRowStatus } from "@maps/backend-client";

/** Wie die Linie, die in einen Stopp hineinführt, aussieht: wie auf der Karte. */
export type RailKind = "done" | "current" | "upcoming";

/** Erledigt = gedämpft, erster offener oder laufender Stopp = aktueller Abschnitt, danach blass. */
export function railKinds(stops: readonly { readonly status: StopRowStatus }[]): RailKind[] {
  const firstRemaining = stops.findIndex((s) => !isClosed(s));
  return stops.map((s, i) => (isClosed(s) ? "done" : i === firstRemaining ? "current" : "upcoming"));
}

import type { StopStatus } from "@maps/domain";

/** Wie die Linie, die in einen Stopp hineinführt, aussieht: wie auf der Karte. */
export type RailKind = "done" | "current" | "upcoming";

/** Erledigt = gedämpft, erster offener oder laufender Stopp = aktueller Abschnitt, danach blass. */
export function railKinds(stops: readonly { readonly status: StopStatus }[]): RailKind[] {
  const firstRemaining = stops.findIndex((s) => s.status !== "erledigt");
  return stops.map((s, i) => (s.status === "erledigt" ? "done" : i === firstRemaining ? "current" : "upcoming"));
}

import type { TourPhase } from "@maps/tour-lifecycle";
import type { AppStop } from "./toStops";

export type Screen =
  | { readonly kind: "empty" }
  | { readonly kind: "next-stop"; readonly stop: AppStop }
  | { readonly kind: "navigate-stop"; readonly stop: AppStop; readonly remaining: readonly AppStop[] }
  | { readonly kind: "day-end-choice" }
  | { readonly kind: "day-end-navigate"; readonly where: "home" | "branch" }
  | { readonly kind: "finished" };

/**
 * Welcher Bildschirm? Offene Stopps haben Vorrang vor dem Tagesende: Wer nach Feierabend
 * noch einen Kunden bekommt, sieht wieder "Losfahren". Zuhause angekommen merkt sich nur das Handy.
 */
export function decideScreen(phase: TourPhase, stops: readonly AppStop[], homeReached: boolean): Screen {
  // "nicht erreicht" bleibt aktuell (nur gemeldet), bis er erledigt, später oder übersprungen ist.
  const current = stops.find((s) => s.status === "unterwegs") ?? stops.find((s) => s.status === "nicht-erreicht");
  if (current) {
    const open = stops.filter((s) => s.status === "offen");
    return { kind: "navigate-stop", stop: current, remaining: [current, ...open] };
  }
  const next = stops.find((s) => s.status === "offen");
  if (next) return { kind: "next-stop", stop: next };
  if (stops.length === 0) return { kind: "empty" };

  switch (phase) {
    case "heading-home":
      return homeReached ? { kind: "finished" } : { kind: "day-end-navigate", where: "home" };
    case "heading-branch":
      return { kind: "day-end-navigate", where: "branch" };
    case "finished":
      return { kind: "finished" };
    case "none":
      return { kind: "empty" };
    default:
      // Alles erledigt, Wahl steht noch aus.
      return { kind: "day-end-choice" };
  }
}

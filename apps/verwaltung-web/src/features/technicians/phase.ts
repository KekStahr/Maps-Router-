import { isTracking, tourPhase } from "@maps/tour-lifecycle";
import type { FullTour } from "../../data/rows";

/** Kurzer deutscher Statustext zur Phase der Tour. */
export function phaseText(tour: FullTour | undefined): string {
  const current = tour?.stops.find((s) => s.status === "unterwegs");
  switch (tourPhase(tour)) {
    case "none":
      return "Keine Tour";
    case "ready":
      return "Bereit";
    case "driving":
      return `Fährt zu ${current?.label ?? "Kunde"}`;
    case "at-stop":
      return `Bei ${current?.label ?? "Kunde"}`;
    case "between-stops":
      return "Zwischen zwei Kunden";
    case "choose-day-end":
      return "Letzter Kunde fertig";
    case "heading-branch":
      return "Fährt zur Filiale";
    case "heading-home":
    case "finished":
      return "Feierabend";
  }
}

/** "3 von 7 erledigt", ohne Tour nichts. */
export function progressText(tour: FullTour | undefined): string | undefined {
  if (!tour || tour.stops.length === 0) return undefined;
  const done = tour.stops.filter((s) => s.status === "erledigt").length;
  return `${done} von ${tour.stops.length} erledigt`;
}

/** Fehlt die Position, weil sie gar nicht da sein soll (Feierabend, noch nicht gestartet)? Dann kein Hinweis. */
export function expectsNoPosition(tour: FullTour | undefined): boolean {
  return !isTracking(tourPhase(tour));
}

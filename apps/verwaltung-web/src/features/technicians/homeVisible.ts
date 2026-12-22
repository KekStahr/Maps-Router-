import { isClosed } from "@maps/backend-client";
import { tourPhase } from "@maps/tour-lifecycle";
import type { FullTour } from "../../data/rows";

/**
 * Sieht das Büro das Zuhause des Technikers auf der Karte? Nur auf der Fahrt nach Hause, und, wenn sein Tag
 * zu Hause endet, auch beim letzten Kunden und danach. Sonst nie.
 */
export function homeVisible(tour: FullTour | undefined, endFrom: "zuhause" | "firma"): boolean {
  const phase = tourPhase(tour);
  if (phase === "heading-home") return true;
  if (endFrom === "firma") return false;
  if (phase === "choose-day-end") return true;
  if (phase !== "driving" && phase !== "at-stop") return false;
  return (tour?.stops.filter((s) => !isClosed(s)).length ?? 0) === 1;
}

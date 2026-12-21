import type { SpeedLimitSpan } from "@maps/domain";
import type { GeoapifyStep } from "./geoapifyTypes";

/**
 * Tempolimit pro Schritt (nur mit details=route_details) als Spannen über `leg.shape`.
 * Fehlendes Feld oder 0 = unbekannt. Gleiche Nachbarn werden zusammengefasst.
 */
export function mapGeoapifySpeedLimits(steps: readonly GeoapifyStep[]): SpeedLimitSpan[] {
  const spans: SpeedLimitSpan[] = [];
  for (const step of steps) {
    if (step.to_index <= step.from_index) continue; // Ziel-Schritt ohne Länge
    const kmh = step.speed_limit && step.speed_limit > 0 ? step.speed_limit : undefined;
    const last = spans[spans.length - 1];
    if (last && last.kmh === kmh && last.toIndex === step.from_index) {
      spans[spans.length - 1] = { ...last, toIndex: step.to_index };
    } else {
      spans.push({ fromIndex: step.from_index, toIndex: step.to_index, kmh });
    }
  }
  return spans;
}

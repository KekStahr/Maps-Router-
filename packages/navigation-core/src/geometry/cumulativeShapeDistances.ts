import type { LatLng } from "@maps/domain";
import { distanceMeters } from "./distanceMeters";

/**
 * Strecke vom Anfang der Linie bis zu jedem Punkt in Metern.
 * Ergebnis hat so viele Einträge wie `shape`; der erste ist immer 0.
 */
export function cumulativeShapeDistances(shape: readonly LatLng[]): number[] {
  const result: number[] = [];
  let sum = 0;
  shape.forEach((point, i) => {
    const prev = shape[i - 1];
    if (prev) sum += distanceMeters(prev, point);
    result.push(sum);
  });
  return result;
}

import type { LatLng } from "@maps/domain";
import { haversineM } from "./haversine";

/** Angenommene Durchschnittsgeschwindigkeit im Stadtverkehr (Notfall-Schätzung). */
const URBAN_SPEED_MPS = 30 / 3.6;

/**
 * Notfall-Matrix, falls die Matrix-API ausfällt: Luftlinie geteilt durch 30 km/h.
 * Punkt 0 = Start, 1..n = Stopps. Symmetrisch, Diagonale 0, Ergebnis in Sekunden.
 */
export function crowFlyMatrix(points: readonly LatLng[]): number[][] {
  return points.map((from) =>
    points.map((to) => haversineM(from, to) / URBAN_SPEED_MPS),
  );
}

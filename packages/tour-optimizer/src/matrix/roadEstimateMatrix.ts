import type { LatLng } from "@maps/domain";
import { haversineM } from "./haversine";

/** Straßen sind länger als die Luftlinie. */
export const ROAD_FACTOR = 1.3;

/** Tempo nach Strecke: kurz = Stadt, mittel = Landstraße, lang = Autobahn. */
export function estimatedSpeedKmh(roadM: number): number {
  return roadM < 5_000 ? 30 : roadM < 30_000 ? 50 : 80;
}

/**
 * Geschätzte Fahrzeit-Matrix ohne Anbieter (keine Kosten): Luftlinie × 1,3, geteilt durch 30/50/80 km/h
 * (unter 5 km / unter 30 km / darüber). Reicht zum Verteilen; die echten Zeiten kommen danach je Tour.
 */
export function roadEstimateMatrix(points: readonly LatLng[]): number[][] {
  return points.map((from) =>
    points.map((to) => {
      const roadM = haversineM(from, to) * ROAD_FACTOR;
      return roadM / (estimatedSpeedKmh(roadM) / 3.6);
    }),
  );
}

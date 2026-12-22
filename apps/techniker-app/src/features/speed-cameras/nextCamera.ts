import type { LatLng } from "@maps/domain";
import { angleDifferenceDegrees, bearingDegrees, distanceMeters } from "@maps/navigation-core";

export interface SpeedCamera {
  readonly id: string;
  readonly position: LatLng;
  /** Text aus OSM, z. B. "50"; `null` wenn nicht eingetragen. */
  readonly maxspeed: string | null;
  /** Richtung in Grad, in die der Blitzer wirkt; `null` wenn unbekannt. */
  readonly directionDeg: number | null;
}

export const WARN_DISTANCE_M = 500;
const MAX_BEARING_OFFSET_DEG = 35;
const MAX_DIRECTION_OFFSET_DEG = 45;

export interface CameraAhead {
  readonly camera: SpeedCamera;
  readonly distanceM: number;
}

/** Der nächste Blitzer in den nächsten 500 m voraus (Richtung zum Blitzer ±35° zur Fahrtrichtung). */
export function nextCamera(
  position: LatLng,
  headingDeg: number | undefined,
  cameras: readonly SpeedCamera[],
): CameraAhead | null {
  if (headingDeg === undefined) return null;
  let best: CameraAhead | null = null;
  for (const camera of cameras) {
    const distanceM = distanceMeters(position, camera.position);
    if (distanceM > WARN_DISTANCE_M || (best && distanceM >= best.distanceM)) continue;
    if (angleDifferenceDegrees(bearingDegrees(position, camera.position), headingDeg) > MAX_BEARING_OFFSET_DEG) continue;
    // Mit Richtungsangabe zählt der Blitzer nur, wenn er in unsere Fahrtrichtung zeigt.
    if (camera.directionDeg !== null && angleDifferenceDegrees(camera.directionDeg, headingDeg) > MAX_DIRECTION_OFFSET_DEG) continue;
    best = { camera, distanceM };
  }
  return best;
}

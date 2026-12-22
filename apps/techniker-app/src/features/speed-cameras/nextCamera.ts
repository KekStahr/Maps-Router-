import type { LatLng } from "@maps/domain";
import type { SpeedCameraKind } from "./cameraKind";
import { angleDifferenceDegrees, bearingDegrees, distanceMeters } from "@maps/navigation-core";

export interface SpeedCamera {
  readonly id: string;
  /** Standblitzer (Mast) oder mobiler Blitzer (Stativ). */
  readonly kind: SpeedCameraKind;
  readonly position: LatLng;
  /** Text aus OSM, z. B. "50"; `null` wenn nicht eingetragen. */
  readonly maxspeed: string | null;
  /** Richtung in Grad, in die der Blitzer wirkt; `null` wenn unbekannt. */
  readonly directionDeg: number | null;
}

/** Größte mögliche Warnweite. */
export const WARN_DISTANCE_M = 500;
const MAX_BEARING_OFFSET_DEG = 35;
const MAX_DIRECTION_OFFSET_DEG = 45;

/** Zahl aus OSM-maxspeed ("50"); alles andere ("30 mph", "none") gilt als unbekannt. */
function maxspeedKmh(maxspeed: string | null): number | undefined {
  return maxspeed && /^\d+$/.test(maxspeed) ? Number(maxspeed) : undefined;
}

/**
 * Warnweite nach dem Tempolimit des Blitzers: bis 50 km/h (innerorts) 200 m, bis 70 km/h 300 m,
 * bis 100 km/h 400 m, darüber 500 m (Autobahn). Ohne Angabe 300 m. Die eigene Geschwindigkeit zählt nicht.
 */
export function warnDistanceM(cameraMaxspeed: string | null): number {
  const kmh = maxspeedKmh(cameraMaxspeed);
  if (kmh === undefined) return 300;
  return kmh <= 50 ? 200 : kmh <= 70 ? 300 : kmh <= 100 ? 400 : 500;
}

export interface CameraAhead {
  readonly camera: SpeedCamera;
  readonly distanceM: number;
}

/** Der nächste Blitzer innerhalb seiner Warnweite (siehe warnDistanceM) voraus; (Richtung zum Blitzer ±35° zur Fahrtrichtung). */
export function nextCamera(
  position: LatLng,
  headingDeg: number | undefined,
  cameras: readonly SpeedCamera[],
): CameraAhead | null {
  if (headingDeg === undefined) return null;
  let best: CameraAhead | null = null;
  for (const camera of cameras) {
    const distanceM = distanceMeters(position, camera.position);
    if (distanceM > warnDistanceM(camera.maxspeed) || (best && distanceM >= best.distanceM)) continue;
    if (angleDifferenceDegrees(bearingDegrees(position, camera.position), headingDeg) > MAX_BEARING_OFFSET_DEG) continue;
    // Mit Richtungsangabe zählt der Blitzer nur, wenn er in unsere Fahrtrichtung zeigt.
    if (camera.directionDeg !== null && angleDifferenceDegrees(camera.directionDeg, headingDeg) > MAX_DIRECTION_OFFSET_DEG) continue;
    best = { camera, distanceM };
  }
  return best;
}

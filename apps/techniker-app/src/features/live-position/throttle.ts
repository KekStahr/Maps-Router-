import type { LatLng } from "@maps/domain";
import { distanceMeters } from "@maps/navigation-core";

export const SEND_MIN_INTERVAL_MS = 5_000;
export const SEND_MIN_DISTANCE_M = 30;
/** Auch ohne Bewegung ab und zu melden, damit das Auto beim Kunden nicht aus der Karte verschwindet. */
export const SEND_HEARTBEAT_MS = 60_000;

export interface LastSent extends LatLng {
  readonly at: number;
}

/** Senden: frühestens alle 5 s, und nur nach 30 m Bewegung oder nach einer Minute Stillstand. */
export function shouldSendPosition(last: LastSent | undefined, fix: LatLng, nowMs: number): boolean {
  if (!last) return true;
  const elapsed = nowMs - last.at;
  if (elapsed < SEND_MIN_INTERVAL_MS) return false;
  return distanceMeters(last, fix) >= SEND_MIN_DISTANCE_M || elapsed >= SEND_HEARTBEAT_MS;
}

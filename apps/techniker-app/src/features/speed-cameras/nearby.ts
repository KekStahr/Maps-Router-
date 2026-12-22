import type { NearbySpeedCamera } from "@maps/backend-client";
import type { LatLng } from "@maps/domain";
import { distanceMeters } from "@maps/navigation-core";
import type { SpeedCamera } from "./nextCamera";

/** Nur Blitzer in diesem Umkreis um den Techniker werden geladen und gezeichnet. */
export const NEARBY_RADIUS_M = 10_000;
/** Neu laden nach so vielen Metern Weg vom letzten Ladepunkt oder nach so langer Zeit. */
export const RELOAD_DISTANCE_M = 3_000;
export const RELOAD_AFTER_MS = 5 * 60_000;

export function inRadius(cameras: readonly SpeedCamera[], center: LatLng, radiusM = NEARBY_RADIUS_M): SpeedCamera[] {
  return cameras.filter((c) => distanceMeters(center, c.position) <= radiusM);
}

export interface LoadPoint {
  readonly point: LatLng;
  readonly at: number;
}

/** Muss die Umgebung neu geladen werden? Ja ohne früheren Ladepunkt, nach mehr als 3 km oder nach 5 Minuten. */
export function needsReload(last: LoadPoint | null, here: LatLng, now: number): boolean {
  if (!last) return true;
  return now - last.at >= RELOAD_AFTER_MS || distanceMeters(last.point, here) > RELOAD_DISTANCE_M;
}

/** Meldung eines Kollegen als Blitzer für die Warnung: ohne Tempolimit (300 m) und ohne Richtung. */
export function fromReport(report: NearbySpeedCamera): SpeedCamera {
  return { id: `report-${report.id}`, kind: report.kind, position: { lat: report.lat, lng: report.lng }, maxspeed: null, directionDeg: null };
}

/** Gleiche Stelle doppelt (Datei und Meldung)? Dann nur einmal, die Meldung gewinnt. */
export function mergeCameras(hosted: readonly SpeedCamera[], reports: readonly SpeedCamera[], sameSpotM = 25): SpeedCamera[] {
  const rest = hosted.filter((h) => !reports.some((r) => distanceMeters(h.position, r.position) <= sameSpotM));
  return [...reports, ...rest];
}

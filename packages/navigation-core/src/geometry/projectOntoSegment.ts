import type { LatLng } from "@maps/domain";
import { distanceMeters, toRadians } from "./distanceMeters";

export interface SegmentProjection {
  /** Nächster Punkt auf der Strecke a-b. */
  readonly point: LatLng;
  /** 0 = am Anfang a, 1 = am Ende b. */
  readonly fraction: number;
  /** Abstand des Punkts p von der Strecke in Metern. */
  readonly distanceM: number;
}

/**
 * Nächster Punkt auf der Strecke a-b zu p.
 * Rechnet lokal in der Ebene (reicht für Straßenabschnitte), Abstand danach per Haversine.
 * Eine Strecke der Länge 0 (a = b) liefert a mit fraction 0.
 */
export function projectOntoSegment(p: LatLng, a: LatLng, b: LatLng): SegmentProjection {
  const cosLat = Math.cos(toRadians(a.lat));
  const bx = (b.lng - a.lng) * cosLat;
  const by = b.lat - a.lat;
  const px = (p.lng - a.lng) * cosLat;
  const py = p.lat - a.lat;
  const lenSq = bx * bx + by * by;
  const raw = lenSq === 0 ? 0 : (px * bx + py * by) / lenSq;
  const fraction = Math.min(1, Math.max(0, raw));
  const point = { lat: a.lat + (b.lat - a.lat) * fraction, lng: a.lng + (b.lng - a.lng) * fraction };
  return { point, fraction, distanceM: distanceMeters(p, point) };
}

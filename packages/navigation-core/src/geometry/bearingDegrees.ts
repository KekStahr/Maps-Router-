import type { LatLng } from "@maps/domain";
import { toRadians } from "./distanceMeters";

/** Richtung von a nach b in Grad (0 = Norden, 90 = Osten), Bereich 0 bis < 360. */
export function bearingDegrees(a: LatLng, b: LatLng): number {
  const dLng = toRadians(b.lng - a.lng);
  const lat1 = toRadians(a.lat);
  const lat2 = toRadians(b.lat);
  const y = Math.sin(dLng) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
  const deg = (Math.atan2(y, x) * 180) / Math.PI;
  return (deg + 360) % 360;
}

/** Kleinster Winkelunterschied zweier Richtungen, 0 bis 180 Grad. */
export function angleDifferenceDegrees(a: number, b: number): number {
  const diff = Math.abs(a - b) % 360;
  return diff > 180 ? 360 - diff : diff;
}

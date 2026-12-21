import type { LatLng } from "@maps/domain";

/**
 * Pfad + Query für Geoapify `GET /v1/routing`.
 * Waypoints als `lonlat:lon,lat|...` (eindeutig). Ein Waypoint = ein Stopp, also eine Leg pro Stopp.
 * details: Ansagen mit Typ (instruction_details), Tempolimit je Schritt (route_details), Form (polyline6).
 */
export function buildGeoapifyRouteRequest(start: LatLng, stops: readonly LatLng[], apiKey: string): string {
  const params = new URLSearchParams({
    waypoints: [start, ...stops].map((p) => `lonlat:${p.lng},${p.lat}`).join("|"),
    mode: "drive",
    lang: "de",
    details: "instruction_details,route_details,polyline6",
    format: "json",
    apiKey,
  });
  return `/v1/routing?${params.toString()}`;
}

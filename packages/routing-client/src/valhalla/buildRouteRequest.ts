import type { LatLng } from "@maps/domain";

/**
 * Baut den JSON-Body für Valhalla `/route`.
 * Orte vom Typ "break" (Standard): jeder Ort beendet ein Teilstück, also eine RouteLeg pro Stopp.
 */
export function buildRouteRequest(start: LatLng, stops: readonly LatLng[]) {
  return {
    locations: [start, ...stops].map((p) => ({ lat: p.lat, lon: p.lng, type: "break" })),
    costing: "auto",
    language: "de-DE",
    directions_type: "instructions",
    units: "kilometers",
  };
}

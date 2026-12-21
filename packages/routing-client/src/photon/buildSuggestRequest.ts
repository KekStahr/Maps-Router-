import type { LatLng } from "@maps/domain";

/** Pfad + Query für Photon `/api`. `near` verschiebt die Treffer Richtung Techniker (Location-Bias). */
export function buildSuggestRequest(query: string, near?: LatLng): string {
  const params = new URLSearchParams({ q: query, lang: "de", limit: "5" });
  if (near) {
    params.set("lat", String(near.lat));
    params.set("lon", String(near.lng));
  }
  return `/api?${params.toString()}`;
}

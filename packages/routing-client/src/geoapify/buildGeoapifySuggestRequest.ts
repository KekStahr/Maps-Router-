import type { LatLng } from "@maps/domain";

/**
 * Pfad + Query für Geoapify `GET /v1/geocode/autocomplete`.
 * Nur Deutschland (filter), Ergebnisse nahe `near` bevorzugt (bias=proximity:lon,lat).
 */
export function buildGeoapifySuggestRequest(query: string, apiKey: string, near?: LatLng): string {
  const params = new URLSearchParams({
    text: query,
    lang: "de",
    filter: "countrycode:de",
    limit: "5",
    format: "json",
  });
  if (near) params.set("bias", `proximity:${near.lng},${near.lat}`);
  params.set("apiKey", apiKey);
  return `/v1/geocode/autocomplete?${params.toString()}`;
}

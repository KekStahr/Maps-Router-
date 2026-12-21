import type { AddressSuggestion } from "@maps/domain";
import { formatGermanAddress } from "../address-format/formatGermanAddress";
import type { PhotonResponse } from "./photonTypes";

/** Photon liefert Koordinaten als [Länge, Breite] (GeoJSON). Treffer ohne Punkt fallen weg. */
export function mapSuggestions(response: PhotonResponse): AddressSuggestion[] {
  const suggestions: AddressSuggestion[] = [];
  for (const feature of response.features) {
    const [lng, lat] = feature.geometry.coordinates;
    if (feature.geometry.type !== "Point" || lng === undefined || lat === undefined) continue;
    const label = formatGermanAddress(feature.properties);
    if (label) suggestions.push({ label, position: { lat, lng } });
  }
  return suggestions;
}

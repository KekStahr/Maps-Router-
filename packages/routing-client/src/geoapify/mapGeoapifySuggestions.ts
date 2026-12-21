import type { AddressSuggestion } from "@maps/domain";
import { formatGermanAddress } from "../address-format/formatGermanAddress";
import type { GeoapifyResponse } from "./geoapifyTypes";

export function mapGeoapifySuggestions(response: GeoapifyResponse): AddressSuggestion[] {
  const suggestions: AddressSuggestion[] = [];
  for (const r of response.results) {
    const label =
      formatGermanAddress({ ...r, locality: r.suburb }) || r.formatted || "";
    if (label) suggestions.push({ label, position: { lat: r.lat, lng: r.lon } });
  }
  return suggestions;
}

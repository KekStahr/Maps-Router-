import type { AddressSuggestion } from "@maps/domain";
import { formatGermanAddress } from "../address-format/formatGermanAddress";
import type { GeoapifyResponse } from "./geoapifyTypes";

const MAX_LABEL = 300;
const inRange = (value: unknown, limit: number): value is number =>
  typeof value === "number" && Number.isFinite(value) && Math.abs(value) <= limit;

/** Übernimmt nur Treffer mit gültiger Position und Text: der Anbieter wird nicht blind weitergereicht. */
export function mapGeoapifySuggestions(response: GeoapifyResponse): AddressSuggestion[] {
  const suggestions: AddressSuggestion[] = [];
  for (const r of response.results ?? []) {
    if (!inRange(r.lat, 90) || !inRange(r.lon, 180)) continue;
    const raw = formatGermanAddress({ ...r, locality: r.suburb }) || r.formatted || "";
    const label = typeof raw === "string" ? raw.trim().slice(0, MAX_LABEL) : "";
    if (label) suggestions.push({ label, position: { lat: r.lat, lng: r.lon } });
  }
  return suggestions;
}

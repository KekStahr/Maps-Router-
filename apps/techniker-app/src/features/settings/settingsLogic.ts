import type { AddressSuggestion } from "@maps/domain";

export type StartFrom = "zuhause" | "firma";

/** Unbekannter oder fehlender Wert gilt als "zuhause" (so war es bisher). */
export function parseStartFrom(value: unknown): StartFrom {
  return value === "firma" ? "firma" : "zuhause";
}

/** Die drei Spalten, die der Techniker für seine Heimadresse selbst ändern darf. */
export function homeUpdate(a: AddressSuggestion) {
  return { home_address: a.label, home_lat: a.position.lat, home_lng: a.position.lng };
}

export const CAMERA_WARNING_TEXT =
  "Laut § 23 Abs. 1c StVO darf beim Fahren keine Blitzer-Warnung genutzt werden, auch nicht über den Beifahrer. Bußgeld 75 €, 1 Punkt. Du entscheidest selbst und trägst die Verantwortung.";
export const CAMERA_MISSING_TEXT = "Blitzerdaten sind noch nicht eingerichtet.";

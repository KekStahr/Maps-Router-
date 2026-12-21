/** Adress-Teile, wie sie jeder Geocoder (Photon, Geoapify) liefert. */
export interface AddressParts {
  readonly name?: string | undefined;
  readonly street?: string | undefined;
  readonly housenumber?: string | undefined;
  readonly postcode?: string | undefined;
  readonly city?: string | undefined;
  readonly locality?: string | undefined;
  readonly district?: string | undefined;
}

/**
 * Deutsche Schreibweise: "[Name, ]Straße Hausnummer, PLZ Ort".
 * Teile, die fehlen, fallen einfach weg.
 */
export function formatGermanAddress(parts: AddressParts): string {
  const { name, street, housenumber, postcode, city, locality, district } = parts;
  const streetLine = street ? [street, housenumber].filter(Boolean).join(" ") : undefined;
  const town = city ?? locality ?? district;
  // Bei Straßen- oder Orts-Treffern ist name == Straße/Ort: nicht doppelt anzeigen.
  const namePart = name && name !== street && name !== town ? name : undefined;
  const place = [postcode, town].filter(Boolean).join(" ");
  return [namePart, streetLine, place].filter((part) => part).join(", ");
}

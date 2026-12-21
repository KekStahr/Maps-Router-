import type { LatLng } from "./geo";

/** Ein Adressvorschlag beim Tippen, unabhängig vom Geocoder (Photon, gehosteter Dienst, ...). */
export interface AddressSuggestion {
  /** Deutsch lesbar, z. B. "Marktstraße 12, 51145 Köln". */
  readonly label: string;
  readonly position: LatLng;
}

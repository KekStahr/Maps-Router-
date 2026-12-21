import type { AddressSuggestion, LatLng } from "@maps/domain";

/** Austauschbare Adresssuche: Photon heute, ein gehosteter Dienst morgen. */
export interface AddressSearch {
  /** `near` verschiebt die Treffer in die Nähe (z. B. Position des Technikers). */
  suggest(query: string, near?: LatLng): Promise<AddressSuggestion[]>;
}

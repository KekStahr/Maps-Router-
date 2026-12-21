import type { AddressSuggestion, LatLng } from "@maps/domain";
import type { ClientOptions } from "../http/clientOptions";
import { fetchJson } from "../http/fetchJson";
import type { AddressSearch } from "./addressSearch";
import { buildSuggestRequest } from "./buildSuggestRequest";
import { mapSuggestions } from "./mapSuggestions";
import type { PhotonResponse } from "./photonTypes";

/** Photon als `AddressSearch`. Kein Debounce hier: das macht die Oberfläche. */
export function createPhotonAddressSearch(options: ClientOptions): AddressSearch {
  return {
    async suggest(query: string, near?: LatLng): Promise<AddressSuggestion[]> {
      if (query.trim() === "") return [];
      const response = await fetchJson({ options, path: buildSuggestRequest(query.trim(), near) });
      return mapSuggestions(response as PhotonResponse);
    },
  };
}

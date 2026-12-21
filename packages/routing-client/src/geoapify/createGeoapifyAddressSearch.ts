import type { AddressSuggestion, LatLng } from "@maps/domain";
import { fetchJson } from "../http/fetchJson";
import type { AddressSearch } from "../photon/addressSearch";
import { buildGeoapifySuggestRequest } from "./buildGeoapifySuggestRequest";
import type { GeoapifyResponse } from "./geoapifyTypes";
import { toClientOptions, type GeoapifyOptions } from "./geoapifyOptions";
import { mapGeoapifySuggestions } from "./mapGeoapifySuggestions";

/** Geoapify als `AddressSearch` (gehosteter Dienst, nur Deutschland). */
export function createGeoapifyAddressSearch(options: GeoapifyOptions): AddressSearch {
  const clientOptions = toClientOptions(options);
  return {
    async suggest(query: string, near?: LatLng): Promise<AddressSuggestion[]> {
      if (query.trim() === "") return [];
      const path = buildGeoapifySuggestRequest(query.trim(), options.apiKey, near);
      const response = await fetchJson({ options: clientOptions, path });
      return mapGeoapifySuggestions(response as GeoapifyResponse);
    },
  };
}

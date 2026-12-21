import {
  createGeoapifyAddressSearch,
  createPhotonAddressSearch,
  type AddressSearch,
} from "@maps/routing-client";
import type { GatewayConfig } from "../config/gatewayConfig";

/** Geoapify, sobald ein Schlüssel da ist (Testphase), sonst Photon (eigener Server). */
export function createAddressSearch(config: GatewayConfig, fetchFn: typeof fetch): AddressSearch {
  if (config.geoapifyApiKey !== undefined) {
    return createGeoapifyAddressSearch({ apiKey: config.geoapifyApiKey, fetch: fetchFn });
  }
  if (config.photonUrl !== undefined) {
    return createPhotonAddressSearch({ baseUrl: config.photonUrl, fetch: fetchFn });
  }
  throw new Error("Kein Geocoder eingerichtet: GEOAPIFY_API_KEY oder PHOTON_URL fehlt.");
}

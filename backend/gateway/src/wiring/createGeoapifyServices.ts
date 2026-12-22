import {
  createGeoapifyAddressSearch,
  createGeoapifyMatrixProvider,
  createGeoapifyRouteProvider,
} from "@maps/routing-client";
import type { GatewayConfig } from "../config/gatewayConfig";
import { createMatrixCellCache } from "./createMatrixCellCache";
import { distributeWithMatrix } from "./distributeWithMatrix";
import type { GatewayServices } from "./gatewayServices";
import { optimizeWithMatrix } from "./optimizeWithMatrix";
import { scheduleWithMatrix } from "./scheduleWithMatrix";

/** Testphase (kostenlos): Route, Fahrzeit-Matrix und Adressen von Geoapify, Reihenfolge rechnen wir selbst. */
export function createGeoapifyServices(config: GatewayConfig, timeoutFetch: typeof fetch): GatewayServices {
  if (config.geoapifyApiKey === undefined) throw new Error("geoapify braucht GEOAPIFY_API_KEY.");
  const options = { apiKey: config.geoapifyApiKey, fetch: timeoutFetch };
  // Ein Cache für alle Anfragen: dieselben Adressen kosten beim nächsten Planen keine Credits.
  const matrix = createGeoapifyMatrixProvider({ ...options, cache: createMatrixCellCache() });
  return {
    routes: createGeoapifyRouteProvider(options),
    optimize: optimizeWithMatrix(matrix),
    schedule: scheduleWithMatrix(matrix),
    distribute: distributeWithMatrix(matrix),
    addressSearch: createGeoapifyAddressSearch(options),
  };
}

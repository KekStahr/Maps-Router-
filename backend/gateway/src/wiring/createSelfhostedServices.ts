import {
  createValhallaRouteProvider,
  optimizeStopOrder,
  type ClientOptions,
} from "@maps/routing-client";
import type { GatewayConfig } from "../config/gatewayConfig";
import { createAddressSearch } from "./createAddressSearch";
import type { GatewayServices } from "./gatewayServices";

/** Ausbaustufe: eigene Server Valhalla (Route + Tempolimits) und VROOM (Reihenfolge). */
export function createSelfhostedServices(config: GatewayConfig, timeoutFetch: typeof fetch): GatewayServices {
  if (config.valhallaUrl === undefined || config.vroomUrl === undefined) {
    throw new Error("selfhosted braucht VALHALLA_URL und VROOM_URL.");
  }
  const valhalla: ClientOptions = { baseUrl: config.valhallaUrl, fetch: timeoutFetch };
  const vroom: ClientOptions = { baseUrl: config.vroomUrl, fetch: timeoutFetch };
  return {
    routes: createValhallaRouteProvider(valhalla),
    optimize: (start, stops, options) => optimizeStopOrder(vroom, start, stops, options),
    addressSearch: createAddressSearch(config, timeoutFetch),
  };
}

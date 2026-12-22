import {
  createValhallaRouteProvider,
  optimizeStopOrder,
  type TravelMatrixProvider,
  type ClientOptions,
} from "@maps/routing-client";
import type { GatewayConfig } from "../config/gatewayConfig";
import { createAddressSearch } from "./createAddressSearch";
import { crowFlyMatrix } from "@maps/tour-optimizer";
import { distributeWithMatrix } from "./distributeWithMatrix";
import type { GatewayServices } from "./gatewayServices";
import { scheduleWithMatrix } from "./scheduleWithMatrix";

/** shortcut: Luftlinie/30 km/h statt echter Fahrzeiten, bis Valhalla eine Matrix liefert (sources_to_targets). */
const crowFlyProvider: TravelMatrixProvider = {
  matrix: async (points) => ({ durationsS: crowFlyMatrix(points), distancesM: [] }),
};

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
    schedule: scheduleWithMatrix(crowFlyProvider),
    distribute: distributeWithMatrix(crowFlyProvider),
    addressSearch: createAddressSearch(config, timeoutFetch),
  };
}

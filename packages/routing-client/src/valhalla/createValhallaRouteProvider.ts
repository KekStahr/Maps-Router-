import type { LatLng, Route } from "@maps/domain";
import type { ClientOptions } from "../http/clientOptions";
import type { RouteProvider } from "../provider/routeProvider";
import { fetchRoute } from "./fetchRoute";
import { fetchSpeedLimits } from "./fetchSpeedLimits";

/** Valhalla als `RouteProvider`: Route holen, dann pro Teilstück die Tempolimits nachladen. */
export function createValhallaRouteProvider(options: ClientOptions): RouteProvider {
  return {
    async route(start: LatLng, stops: readonly LatLng[]): Promise<Route> {
      if (stops.length === 0) return { legs: [] };
      const route = await fetchRoute(options, start, stops);
      const legs = await Promise.all(
        route.legs.map(async (leg) => ({ ...leg, speedLimits: await fetchSpeedLimits(options, leg) })),
      );
      return { legs };
    },
  };
}

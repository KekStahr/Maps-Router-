import type { LatLng, Route } from "@maps/domain";
import { fetchJson } from "../http/fetchJson";
import type { RouteProvider } from "../provider/routeProvider";
import { buildGeoapifyRouteRequest } from "./buildGeoapifyRouteRequest";
import { toClientOptions, type GeoapifyOptions } from "./geoapifyOptions";
import type { GeoapifyRoutingResponse } from "./geoapifyTypes";
import { mapGeoapifyRouteResponse } from "./mapGeoapifyRouteResponse";

/** Geoapify als `RouteProvider`: eine Anfrage liefert Route, Ansagen und Tempolimits. */
export function createGeoapifyRouteProvider(options: GeoapifyOptions): RouteProvider {
  const clientOptions = toClientOptions(options);
  return {
    async route(start: LatLng, stops: readonly LatLng[]): Promise<Route> {
      if (stops.length === 0) return { legs: [] };
      const path = buildGeoapifyRouteRequest(start, stops, options.apiKey);
      const response = await fetchJson({ options: clientOptions, path });
      return mapGeoapifyRouteResponse(response as GeoapifyRoutingResponse);
    },
  };
}

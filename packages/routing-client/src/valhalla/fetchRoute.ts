import type { LatLng, Route } from "@maps/domain";
import type { ClientOptions } from "../http/clientOptions";
import { fetchJson } from "../http/fetchJson";
import { buildRouteRequest } from "./buildRouteRequest";
import { mapRouteResponse } from "./mapRouteResponse";
import type { ValhallaRouteResponse } from "./valhallaTypes";

/** Route vom Start über alle Stopps (in dieser Reihenfolge). Eine RouteLeg pro Stopp. */
export async function fetchRoute(
  options: ClientOptions,
  start: LatLng,
  stops: readonly LatLng[],
): Promise<Route> {
  const response = await fetchJson({
    options,
    path: "/route",
    jsonBody: buildRouteRequest(start, stops),
  });
  return mapRouteResponse(response as ValhallaRouteResponse);
}

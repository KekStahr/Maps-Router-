import type { LatLng } from "@maps/domain";
import type { ClientOptions } from "../http/clientOptions";
import { fetchJson } from "../http/fetchJson";
import { buildOptimizeRequest } from "./buildOptimizeRequest";
import { mapOptimizeResponse } from "./mapOptimizeResponse";
import type { StopToOrder, VroomResponse } from "./vroomTypes";

export interface OptimizeOptions {
  /**
   * Stopp, den der Techniker schon ansteuert. Er bleibt vorn.
   * Die übrigen werden ab diesem Stopp optimiert (er dient als Startpunkt für VROOM).
   */
  readonly pinFirstStopId?: string;
}

/** Beste Reihenfolge der Stopps ab `start`, Route endet offen. Gibt Stopp-Ids zurück. */
export async function optimizeStopOrder(
  options: ClientOptions,
  start: LatLng,
  stops: readonly StopToOrder[],
  optimize: OptimizeOptions = {},
): Promise<string[]> {
  const pinned = stops.find((s) => s.id === optimize.pinFirstStopId);
  const rest = pinned ? stops.filter((s) => s !== pinned) : stops;
  if (rest.length === 0) return pinned ? [pinned.id] : [];

  const response = await fetchJson({
    options,
    path: "/",
    jsonBody: buildOptimizeRequest(pinned ? pinned.position : start, rest),
  });
  const order = mapOptimizeResponse(response as VroomResponse, rest);
  return pinned ? [pinned.id, ...order] : order;
}

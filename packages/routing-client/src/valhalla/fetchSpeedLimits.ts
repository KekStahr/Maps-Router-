import type { RouteLeg, SpeedLimitSpan } from "@maps/domain";
import type { ClientOptions } from "../http/clientOptions";
import { fetchJson } from "../http/fetchJson";
import { buildTraceAttributesRequest } from "./buildTraceAttributesRequest";
import { mapSpeedLimits } from "./mapSpeedLimits";
import type { ValhallaTraceAttributesResponse } from "./valhallaTypes";

/**
 * Tempolimits für ein Teilstück. Valhalla `/route` liefert sie nicht,
 * darum eine Zusatzabfrage an `/trace_attributes`. Die Indizes passen zu `leg.shape`.
 */
export async function fetchSpeedLimits(
  options: ClientOptions,
  leg: RouteLeg,
): Promise<SpeedLimitSpan[]> {
  const response = await fetchJson({
    options,
    path: "/trace_attributes",
    jsonBody: buildTraceAttributesRequest(leg),
  });
  return mapSpeedLimits(response as ValhallaTraceAttributesResponse);
}

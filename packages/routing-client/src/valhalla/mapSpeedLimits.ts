import type { SpeedLimitSpan } from "@maps/domain";
import type { ValhallaTraceAttributesResponse, ValhallaTraceEdge } from "./valhallaTypes";

/**
 * Valhalla: 0 = unbekannt, "unlimited" = keine Begrenzung.
 * Domain: undefined = unbekannt, null = keine Begrenzung.
 */
function mapKmh(speedLimit: ValhallaTraceEdge["speed_limit"]): number | null | undefined {
  if (speedLimit === "unlimited") return null;
  if (typeof speedLimit !== "number" || speedLimit <= 0) return undefined;
  return speedLimit;
}

/** Aufeinanderfolgende Kanten mit gleichem Limit werden zu einer Spanne. */
export function mapSpeedLimits(response: ValhallaTraceAttributesResponse): SpeedLimitSpan[] {
  const spans: SpeedLimitSpan[] = [];
  for (const edge of response.edges) {
    const kmh = mapKmh(edge.speed_limit);
    const last = spans[spans.length - 1];
    if (last && last.kmh === kmh && last.toIndex === edge.begin_shape_index) {
      spans[spans.length - 1] = { ...last, toIndex: edge.end_shape_index };
    } else {
      spans.push({ fromIndex: edge.begin_shape_index, toIndex: edge.end_shape_index, kmh });
    }
  }
  return spans;
}

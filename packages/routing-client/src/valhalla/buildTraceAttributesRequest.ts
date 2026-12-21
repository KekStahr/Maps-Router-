import type { RouteLeg } from "@maps/domain";

/**
 * Body für Valhalla `/trace_attributes`: die Form eines Teilstücks erneut abfahren lassen.
 * "edge_walk" passt, weil die Form von Valhalla selbst stammt (exakte Übereinstimmung).
 * Mit `filters` kommt nur zurück, was wir brauchen (kleine Antwort fürs Handy).
 */
export function buildTraceAttributesRequest(leg: RouteLeg) {
  return {
    shape: leg.shape.map((p) => ({ lat: p.lat, lon: p.lng })),
    costing: "auto",
    shape_match: "edge_walk",
    filters: {
      attributes: ["edge.speed_limit", "edge.begin_shape_index", "edge.end_shape_index"],
      action: "include",
    },
  };
}

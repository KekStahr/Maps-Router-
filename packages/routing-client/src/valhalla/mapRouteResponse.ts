import type { Maneuver, Route, RouteLeg } from "@maps/domain";
import { decodePolyline6 } from "./decodePolyline6";
import { mapManeuverType } from "./mapManeuverType";
import type { ValhallaLeg, ValhallaManeuver, ValhallaRouteResponse } from "./valhallaTypes";

function mapManeuver(m: ValhallaManeuver): Maneuver {
  const streetName = m.street_names?.[0];
  return {
    kind: mapManeuverType(m.type),
    shapeIndex: m.begin_shape_index,
    instruction: m.instruction,
    ...(streetName !== undefined ? { streetName } : {}),
    ...(m.roundabout_exit_count !== undefined ? { roundaboutExit: m.roundabout_exit_count } : {}),
  };
}

function mapLeg(leg: ValhallaLeg): RouteLeg {
  return {
    shape: decodePolyline6(leg.shape),
    maneuvers: leg.maneuvers.map(mapManeuver),
    // Tempolimits kommen separat über fetchSpeedLimits (/trace_attributes).
    speedLimits: [],
    distanceM: Math.round(leg.summary.length * 1000),
    durationS: leg.summary.time,
  };
}

export function mapRouteResponse(response: ValhallaRouteResponse): Route {
  return { legs: response.trip.legs.map(mapLeg) };
}

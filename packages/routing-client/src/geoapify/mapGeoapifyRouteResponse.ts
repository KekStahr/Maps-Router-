import type { Maneuver, Route, RouteLeg } from "@maps/domain";
import { decodePolyline6 } from "../valhalla/decodePolyline6";
import type { GeoapifyLeg, GeoapifyRoutingResponse, GeoapifyStep } from "./geoapifyTypes";
import { mapGeoapifyManeuverType } from "./mapGeoapifyManeuverType";
import { mapGeoapifySpeedLimits } from "./mapGeoapifySpeedLimits";

/** Nur Schritte mit Anweisung sind Manöver (bei route_details haben nicht alle eine). */
function mapManeuver(step: GeoapifyStep): Maneuver | undefined {
  const instruction = step.instruction;
  if (!instruction) return undefined;
  const streetName = instruction.streets?.[0];
  return {
    kind: mapGeoapifyManeuverType(instruction.type),
    shapeIndex: step.from_index,
    instruction: instruction.text,
    ...(streetName !== undefined ? { streetName } : {}),
    ...(instruction.roundabout_exit !== undefined ? { roundaboutExit: instruction.roundabout_exit } : {}),
  };
}

function mapLeg(leg: GeoapifyLeg): RouteLeg {
  return {
    shape: decodePolyline6(leg.polyline6),
    maneuvers: leg.steps.flatMap((step) => mapManeuver(step) ?? []),
    speedLimits: mapGeoapifySpeedLimits(leg.steps),
    distanceM: leg.distance,
    durationS: leg.time,
  };
}

export function mapGeoapifyRouteResponse(response: GeoapifyRoutingResponse): Route {
  const result = response.results[0];
  if (!result) throw new Error("Geoapify lieferte keine Route");
  return { legs: result.legs.map(mapLeg) };
}

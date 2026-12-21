import type { ManeuverKind } from "@maps/domain";

/**
 * Valhalla-Manöver-Nummern (proto/descriptors/directions.proto, `Maneuver.Type`)
 * auf unsere ManeuverKind. Alles Unbekannte oder Fähren/Fußgänger-Kram wird "geradeaus".
 */
const KIND_BY_VALHALLA_TYPE: Readonly<Record<number, ManeuverKind>> = {
  1: "start", // kStart
  2: "start", // kStartRight
  3: "start", // kStartLeft
  4: "ziel", // kDestination
  5: "ziel", // kDestinationRight
  6: "ziel", // kDestinationLeft
  7: "geradeaus", // kBecomes
  8: "geradeaus", // kContinue
  9: "leicht-rechts", // kSlightRight
  10: "rechts", // kRight
  11: "scharf-rechts", // kSharpRight
  12: "wenden", // kUturnRight
  13: "wenden", // kUturnLeft
  14: "scharf-links", // kSharpLeft
  15: "links", // kLeft
  16: "leicht-links", // kSlightLeft
  17: "auffahrt", // kRampStraight
  18: "auffahrt", // kRampRight
  19: "auffahrt", // kRampLeft
  20: "ausfahrt", // kExitRight
  21: "ausfahrt", // kExitLeft
  22: "geradeaus", // kStayStraight
  23: "spur-halten-rechts", // kStayRight
  24: "spur-halten-links", // kStayLeft
  25: "einfaedeln", // kMerge
  26: "kreisverkehr", // kRoundaboutEnter
  27: "kreisverkehr-verlassen", // kRoundaboutExit
  28: "faehre", // kFerryEnter
  29: "faehre", // kFerryExit
  37: "einfaedeln", // kMergeRight
  38: "einfaedeln", // kMergeLeft
};

export function mapManeuverType(valhallaType: number): ManeuverKind {
  return KIND_BY_VALHALLA_TYPE[valhallaType] ?? "geradeaus";
}

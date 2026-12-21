import type { ManeuverKind } from "@maps/domain";

/**
 * Geoapify-Instruction-Typen (`instruction.type`, nur mit details=instruction_details)
 * auf unsere ManeuverKind. Unbekanntes, Fähre-Rest und ÖPNV werden "geradeaus".
 */
const KIND_BY_GEOAPIFY_TYPE: Readonly<Record<string, ManeuverKind>> = {
  StartAt: "start",
  StartAtRight: "start",
  StartAtLeft: "start",
  DestinationReached: "ziel",
  DestinationReachedRight: "ziel",
  DestinationReachedLeft: "ziel",
  Straight: "geradeaus",
  SlightRight: "leicht-rechts",
  Right: "rechts",
  SharpRight: "scharf-rechts",
  TurnAroundRight: "wenden",
  TurnAroundLeft: "wenden",
  SharpLeft: "scharf-links",
  Left: "links",
  SlightLeft: "leicht-links",
  ExitRight: "ausfahrt",
  ExitLeft: "ausfahrt",
  StayRight: "spur-halten-rechts",
  StayLeft: "spur-halten-links",
  Merge: "einfaedeln",
  MergeRight: "einfaedeln",
  MergeLeft: "einfaedeln",
  Roundabout: "kreisverkehr",
  FerryEnter: "faehre",
  FerryExit: "faehre",
};

export function mapGeoapifyManeuverType(type: string | undefined): ManeuverKind {
  return (type !== undefined ? KIND_BY_GEOAPIFY_TYPE[type] : undefined) ?? "geradeaus";
}

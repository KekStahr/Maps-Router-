import { describe, expect, it } from "vitest";
import { mapGeoapifyManeuverType } from "./mapGeoapifyManeuverType";

describe("mapGeoapifyManeuverType", () => {
  it.each([
    ["StartAt", "start"],
    ["DestinationReachedRight", "ziel"],
    ["SlightRight", "leicht-rechts"],
    ["Right", "rechts"],
    ["SharpLeft", "scharf-links"],
    ["TurnAroundLeft", "wenden"],
    ["ExitRight", "ausfahrt"],
    ["StayLeft", "spur-halten-links"],
    ["MergeRight", "einfaedeln"],
    ["Roundabout", "kreisverkehr"],
    ["FerryEnter", "faehre"],
  ] as const)("%s -> %s", (type, kind) => {
    expect(mapGeoapifyManeuverType(type)).toBe(kind);
  });

  it("unbekannt oder fehlend wird geradeaus", () => {
    expect(mapGeoapifyManeuverType("Transit")).toBe("geradeaus");
    expect(mapGeoapifyManeuverType(undefined)).toBe("geradeaus");
  });
});

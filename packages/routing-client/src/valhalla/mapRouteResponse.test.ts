import { describe, expect, it } from "vitest";
import fixture from "./fixtures/route.json";
import { mapRouteResponse } from "./mapRouteResponse";

describe("mapRouteResponse (Fixture route.json)", () => {
  const route = mapRouteResponse(fixture);

  it("macht pro Valhalla-Leg eine RouteLeg", () => {
    expect(route.legs).toHaveLength(2);
    expect(route.legs[0]?.shape).toHaveLength(4);
    expect(route.legs[1]?.shape).toHaveLength(3);
  });

  it("rechnet km in Meter um und übernimmt die Zeit", () => {
    expect(route.legs[0]).toMatchObject({ distanceM: 350, durationS: 61.5 });
  });

  it("mappt Manöver mit Art, Index, Text und Straße", () => {
    expect(route.legs[0]?.maneuvers[1]).toEqual({
      kind: "rechts",
      shapeIndex: 2,
      instruction: "Rechts abbiegen auf Hauptstraße.",
      streetName: "Hauptstraße",
    });
    expect(route.legs[0]?.maneuvers[2]?.kind).toBe("ziel");
  });

  it("übernimmt die Ausfahrt im Kreisverkehr", () => {
    expect(route.legs[1]?.maneuvers[1]).toMatchObject({ kind: "kreisverkehr", roundaboutExit: 2 });
  });

  it("lässt Tempolimits leer (kommen aus fetchSpeedLimits)", () => {
    expect(route.legs[0]?.speedLimits).toEqual([]);
  });
});

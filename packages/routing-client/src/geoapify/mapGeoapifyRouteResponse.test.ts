import { describe, expect, it } from "vitest";
import fixture from "./fixtures/routing.json";
import { mapGeoapifyRouteResponse } from "./mapGeoapifyRouteResponse";

describe("mapGeoapifyRouteResponse (Fixture routing.json)", () => {
  const route = mapGeoapifyRouteResponse(fixture);

  it("macht pro Leg eine RouteLeg mit Form, Strecke und Zeit", () => {
    expect(route.legs).toHaveLength(2);
    expect(route.legs[0]?.shape).toHaveLength(4);
    expect(route.legs[0]).toMatchObject({ distanceM: 350, durationS: 61.5 });
  });

  it("mappt Manöver", () => {
    expect(route.legs[0]?.maneuvers.map((m) => m.kind)).toEqual(["start", "rechts", "ziel"]);
    expect(route.legs[0]?.maneuvers[1]).toEqual({
      kind: "rechts",
      shapeIndex: 2,
      instruction: "Rechts abbiegen auf Hauptstraße.",
      streetName: "Hauptstraße",
    });
    expect(route.legs[1]?.maneuvers[1]).toMatchObject({ kind: "kreisverkehr", roundaboutExit: 2 });
  });

  it("macht Tempolimit-Spannen und fasst gleiche zusammen", () => {
    expect(route.legs[0]?.speedLimits).toEqual([
      { fromIndex: 0, toIndex: 2, kmh: 30 },
      { fromIndex: 2, toIndex: 3, kmh: 50 },
    ]);
    expect(route.legs[1]?.speedLimits).toEqual([{ fromIndex: 0, toIndex: 2, kmh: 50 }]);
  });

  it("wirft ohne Ergebnis", () => {
    expect(() => mapGeoapifyRouteResponse({ results: [] })).toThrow();
  });
});

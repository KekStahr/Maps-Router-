import { describe, expect, it } from "vitest";
import { routeGeoJson } from "./routeGeoJson";

const leg = (lat: number) => ({
  shape: [
    { lat, lng: 7 },
    { lat: lat + 1, lng: 8 },
  ],
  maneuvers: [],
  speedLimits: [],
  distanceM: 1,
  durationS: 1,
});

describe("routeGeoJson", () => {
  it("trennt den ersten Abschnitt von den späteren und dreht zu [lng, lat]", () => {
    const { current, upcoming } = routeGeoJson({ legs: [leg(50), leg(51), leg(52)] });
    expect(current.features).toHaveLength(1);
    expect(current.features[0]?.geometry.coordinates[0]).toEqual([7, 50]);
    expect(upcoming.features).toHaveLength(2);
  });

  it("leer ohne Route", () => {
    const { current, upcoming } = routeGeoJson(undefined);
    expect(current.features).toEqual([]);
    expect(upcoming.features).toEqual([]);
  });
});

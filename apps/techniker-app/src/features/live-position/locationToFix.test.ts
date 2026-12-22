import { describe, expect, it } from "vitest";
import { locationToFix } from "./locationToFix";

describe("locationToFix", () => {
  it("übernimmt bekannte Werte", () => {
    const fix = locationToFix({
      coords: { latitude: 50, longitude: 8, accuracy: 5, heading: 90, speed: 12 },
      timestamp: 1000,
    });
    expect(fix).toEqual({ lat: 50, lng: 8, timestamp: 1000, headingDeg: 90, speedMps: 12, accuracyM: 5 });
  });
  it("lässt unbekannte (null oder negative) Werte weg", () => {
    const fix = locationToFix({
      coords: { latitude: 50, longitude: 8, accuracy: null, heading: -1, speed: -1 },
      timestamp: 1000,
    });
    expect(fix).toEqual({ lat: 50, lng: 8, timestamp: 1000 });
  });
});

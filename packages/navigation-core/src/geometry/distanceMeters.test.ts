import { describe, expect, it } from "vitest";
import { distanceMeters } from "./distanceMeters";

describe("distanceMeters", () => {
  it("ist 0 für denselben Punkt", () => {
    expect(distanceMeters({ lat: 52, lng: 9 }, { lat: 52, lng: 9 })).toBe(0);
  });
  it("misst ein Breitengrad als ca. 111,2 km", () => {
    const d = distanceMeters({ lat: 52, lng: 9 }, { lat: 53, lng: 9 });
    expect(d).toBeGreaterThan(111_000);
    expect(d).toBeLessThan(111_400);
  });
  it("ist symmetrisch", () => {
    const a = { lat: 52.5, lng: 13.4 };
    const b = { lat: 48.1, lng: 11.6 };
    expect(distanceMeters(a, b)).toBeCloseTo(distanceMeters(b, a), 6);
  });
  it("Berlin nach München ca. 504 km", () => {
    const d = distanceMeters({ lat: 52.52, lng: 13.405 }, { lat: 48.137, lng: 11.575 });
    expect(d / 1000).toBeGreaterThan(500);
    expect(d / 1000).toBeLessThan(510);
  });
});

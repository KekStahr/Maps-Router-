import { describe, expect, it } from "vitest";
import { angleDifferenceDegrees, bearingDegrees } from "./bearingDegrees";

const o = { lat: 52, lng: 9 };

describe("bearingDegrees", () => {
  it("Norden = 0", () => expect(bearingDegrees(o, { lat: 53, lng: 9 })).toBeCloseTo(0, 3));
  it("Osten = 90", () => expect(bearingDegrees(o, { lat: 52, lng: 10 })).toBeCloseTo(90, 0));
  it("Süden = 180", () => expect(bearingDegrees(o, { lat: 51, lng: 9 })).toBeCloseTo(180, 3));
  it("Westen = 270", () => expect(bearingDegrees(o, { lat: 52, lng: 8 })).toBeCloseTo(270, 0));
});

describe("angleDifferenceDegrees", () => {
  it("geht über die 0-Grad-Grenze", () => expect(angleDifferenceDegrees(350, 10)).toBe(20));
  it("ist höchstens 180", () => expect(angleDifferenceDegrees(0, 180)).toBe(180));
  it("ist symmetrisch", () => expect(angleDifferenceDegrees(30, 100)).toBe(angleDifferenceDegrees(100, 30)));
});

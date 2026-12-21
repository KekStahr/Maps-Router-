import { describe, expect, it } from "vitest";
import { projectOntoSegment } from "./projectOntoSegment";

const a = { lat: 52, lng: 9 };
const b = { lat: 52, lng: 9.01 };

describe("projectOntoSegment", () => {
  it("Punkt in der Mitte neben der Strecke", () => {
    const r = projectOntoSegment({ lat: 52.0001, lng: 9.005 }, a, b);
    expect(r.fraction).toBeCloseTo(0.5, 3);
    expect(r.distanceM).toBeGreaterThan(10);
    expect(r.distanceM).toBeLessThan(12);
  });
  it("Punkt vor dem Anfang wird auf a geklemmt", () => {
    const r = projectOntoSegment({ lat: 52, lng: 8.99 }, a, b);
    expect(r.fraction).toBe(0);
    expect(r.point).toEqual(a);
  });
  it("Punkt hinter dem Ende wird auf b geklemmt", () => {
    expect(projectOntoSegment({ lat: 52, lng: 9.02 }, a, b).fraction).toBe(1);
  });
  it("Strecke mit Länge 0 liefert a ohne NaN", () => {
    const r = projectOntoSegment({ lat: 52.001, lng: 9 }, a, a);
    expect(r.fraction).toBe(0);
    expect(r.distanceM).toBeGreaterThan(100);
    expect(Number.isNaN(r.distanceM)).toBe(false);
  });
  it("Punkt auf der Strecke hat Abstand ~0", () => {
    expect(projectOntoSegment({ lat: 52, lng: 9.004 }, a, b).distanceM).toBeLessThan(0.01);
  });
});

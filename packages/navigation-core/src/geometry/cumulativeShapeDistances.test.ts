import { describe, expect, it } from "vitest";
import { cumulativeShapeDistances } from "./cumulativeShapeDistances";

describe("cumulativeShapeDistances", () => {
  it("leere Linie gibt leere Liste", () => expect(cumulativeShapeDistances([])).toEqual([]));
  it("ein Punkt gibt [0]", () => expect(cumulativeShapeDistances([{ lat: 1, lng: 1 }])).toEqual([0]));
  it("summiert die Abschnitte auf", () => {
    const r = cumulativeShapeDistances([
      { lat: 52, lng: 9 },
      { lat: 52.001, lng: 9 },
      { lat: 52.002, lng: 9 },
    ]);
    expect(r[0]).toBe(0);
    expect(r[1]).toBeCloseTo(111.2, 0);
    expect(r[2]).toBeCloseTo(222.4, 0);
  });
  it("doppelte Punkte (Länge 0) bleiben gleich", () => {
    const p = { lat: 52, lng: 9 };
    expect(cumulativeShapeDistances([p, p, p])).toEqual([0, 0, 0]);
  });
});

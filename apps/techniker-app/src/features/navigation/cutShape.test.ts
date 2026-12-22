import { describe, expect, it } from "vitest";
import { remainingShape } from "./cutShape";

const shape = [
  { lat: 50, lng: 8 },
  { lat: 50.01, lng: 8 },
  { lat: 50.02, lng: 8 },
];

describe("remainingShape", () => {
  it("beginnt am eingerasteten Punkt und lässt Gefahrenes weg", () => {
    const point = { lat: 50.005, lng: 8 };
    expect(remainingShape(shape, { segmentIndex: 0, point })).toEqual([point, shape[1], shape[2]]);
    const later = { lat: 50.015, lng: 8 };
    expect(remainingShape(shape, { segmentIndex: 1, point: later })).toEqual([later, shape[2]]);
  });
  it("lässt eine zu kurze Linie unverändert", () => {
    expect(remainingShape([shape[0]!], { segmentIndex: 0, point: shape[0]! })).toEqual([shape[0]]);
  });
});

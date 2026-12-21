import { describe, expect, it } from "vitest";
import { crowFlyMatrix } from "./crowFlyMatrix";

describe("crowFlyMatrix", () => {
  const koeln = { lat: 50.9375, lng: 6.9603 };
  const porz = { lat: 50.8836, lng: 7.0555 };

  it("hat Diagonale 0 und ist symmetrisch", () => {
    const m = crowFlyMatrix([koeln, porz]);
    expect(m[0]?.[0]).toBe(0);
    expect(m[0]?.[1]).toBeCloseTo(m[1]?.[0] ?? -1, 9);
  });

  it("rechnet Luftlinie mit 30 km/h: Dom -> Porz ca. 9 km => ca. 18 Minuten", () => {
    const seconds = crowFlyMatrix([koeln, porz])[0]?.[1] ?? 0;
    expect(seconds / 60).toBeGreaterThan(15);
    expect(seconds / 60).toBeLessThan(22);
  });

  it("leere Liste ergibt leere Matrix", () => {
    expect(crowFlyMatrix([])).toEqual([]);
  });
});

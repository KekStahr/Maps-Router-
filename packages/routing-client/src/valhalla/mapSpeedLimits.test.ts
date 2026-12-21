import { describe, expect, it } from "vitest";
import fixture from "./fixtures/trace-attributes.json";
import { mapSpeedLimits } from "./mapSpeedLimits";

describe("mapSpeedLimits (Fixture trace-attributes.json)", () => {
  const spans = mapSpeedLimits(fixture as Parameters<typeof mapSpeedLimits>[0]);

  it("übernimmt Zahl und Indizes", () => {
    expect(spans[0]).toEqual({ fromIndex: 0, toIndex: 2, kmh: 30 });
  });

  it("0 heißt unbekannt (undefined)", () => {
    expect(spans[1]?.kmh).toBeUndefined();
  });

  it('"unlimited" heißt keine Begrenzung (null)', () => {
    expect(spans[2]?.kmh).toBeNull();
  });

  it("fehlendes Feld heißt unbekannt", () => {
    expect(spans[3]?.kmh).toBeUndefined();
  });

  it("fasst benachbarte Kanten mit gleichem Limit zusammen", () => {
    const merged = mapSpeedLimits({
      edges: [
        { speed_limit: 50, begin_shape_index: 0, end_shape_index: 2 },
        { speed_limit: 50, begin_shape_index: 2, end_shape_index: 4 },
        { speed_limit: 30, begin_shape_index: 4, end_shape_index: 5 },
      ],
    });
    expect(merged).toEqual([
      { fromIndex: 0, toIndex: 4, kmh: 50 },
      { fromIndex: 4, toIndex: 5, kmh: 30 },
    ]);
  });
});

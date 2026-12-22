import type { GpsFix, RouteLeg } from "@maps/domain";
import { describe, expect, it } from "vitest";
import { INITIAL_STEP_STATE, stepNavigation } from "./stepNavigation";

// Gerade Strecke nach Norden, ca. 1,1 km.
const leg: RouteLeg = {
  shape: [
    { lat: 50, lng: 8 },
    { lat: 50.01, lng: 8 },
  ],
  maneuvers: [{ kind: "ziel", shapeIndex: 1, instruction: "Ziel erreicht" }],
  speedLimits: [{ fromIndex: 0, toIndex: 1, kmh: 50 }],
  distanceM: 1112,
  durationS: 120,
};
const fix = (lat: number, lng: number, speedMps = 10): GpsFix => ({ lat, lng, speedMps, accuracyM: 5, timestamp: 0 });

describe("stepNavigation", () => {
  it("liefert Rest, Limit und Tempo-Stufe", () => {
    const step = stepNavigation(INITIAL_STEP_STATE, fix(50.005, 8, 17), leg);
    expect(step?.progress.remainingM).toBeGreaterThan(500);
    expect(step?.progress.remainingM).toBeLessThan(600);
    expect(step?.limitKmh).toBe(50);
    expect(step?.speedKmh).toBe(61);
    expect(step?.speeding).toBe("minor");
    expect(step?.state.hintSegment).toBe(0);
  });

  it("meldet 'abseits' erst nach mehreren schlechten Positionen", () => {
    let state = INITIAL_STEP_STATE;
    const results = [0, 1, 2].map(() => {
      const step = stepNavigation(state, fix(50.005, 8.01), leg);
      state = step!.state;
      return step!.state.offRoute.isOffRoute;
    });
    expect(results).toEqual([false, false, true]);
  });

  it("sagt jede Stufe nur einmal an", () => {
    const first = stepNavigation(INITIAL_STEP_STATE, fix(50.0099, 8, 10), leg)!;
    expect(first.announcement).not.toBeNull();
    const second = stepNavigation(first.state, fix(50.00995, 8, 10), leg)!;
    expect(second.announcement).toBeNull();
  });

  it("gibt bei leerer Linie null zurück", () => {
    expect(stepNavigation(INITIAL_STEP_STATE, fix(50, 8), { ...leg, shape: [] })).toBeNull();
  });
});

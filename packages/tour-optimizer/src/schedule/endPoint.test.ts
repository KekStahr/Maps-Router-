import { describe, expect, it } from "vitest";
import { randomMatrix } from "../testing/randomMatrix";
import { optimizeScheduledTour } from "./optimizeScheduledTour";
import { scheduleTour } from "./scheduleTour";

const H = 3600_000;
const T0 = 8 * H;
// 0 = Start, 1 und 2 = Stopps, 3 = Endpunkt. Stopp 1 liegt nahe am Ende (100 s), Stopp 2 weit weg (3000 s).
const matrix = [
  [0, 600, 600, 900],
  [600, 0, 600, 100],
  [600, 600, 0, 3000],
  [900, 100, 3000, 0],
];
const noEnd = { matrix: matrix.slice(0, 3).map((r) => r.slice(0, 3)), departAt: T0, serviceS: [0, 3600, 3600] };
const base = { ...noEnd, matrix, endIndex: 3 };

describe("fester Endpunkt", () => {
  it("rechnet die Fahrt vom letzten Stopp zum Ende mit", () => {
    const r = scheduleTour({ ...base, order: [2, 1] });
    expect(r.endAt).toBe(T0 + (600 + 3600 + 600 + 3600) * 1000);
    expect(r.endArrivalAt).toBe(r.endAt + 100_000);
    expect(scheduleTour({ ...base, order: [1, 2] }).endArrivalAt).toBe(r.endAt + 3_000_000);
  });

  it("ohne endIndex bleibt alles beim Alten", () => {
    expect(scheduleTour({ ...noEnd, order: [1, 2] }).endArrivalAt).toBeUndefined();
  });

  it("wählt die Reihenfolge, die nahe am Endpunkt endet", () => {
    expect(optimizeScheduledTour(base).order).toEqual([2, 1]);
    // Ohne Endpunkt sind beide Reihenfolgen gleich lang; der Endpunkt entscheidet.
    expect(optimizeScheduledTour(noEnd).endAt).toBe(T0 + 8_400_000);
  });

  it("warnt vor Schichtende bei Ankunft am Ende, nicht beim letzten Stopp", () => {
    // Letzter Stopp fertig um 10:20:00 + ..., Ankunft am Ende 100 s später.
    const done = T0 + (600 + 3600 + 600 + 3600) * 1000;
    const ok = scheduleTour({ ...base, order: [2, 1], shiftEndMs: done + 100_000 });
    expect(ok.warnings).toEqual([]);
    const late = scheduleTour({ ...base, order: [2, 1], shiftEndMs: done + 50_000 });
    expect(late.warnings).toEqual([{ kind: "shift" }]);
  });

  it("große Tour (Näherung): Permutation ohne Endpunkt-Index, Ende zählt", () => {
    const n = 11;
    const full = randomMatrix(n + 1, 7); // Zeile n+1 dient als Endpunkt
    const r = optimizeScheduledTour({ matrix: full, departAt: T0, serviceS: Array.from({ length: n + 1 }, () => 600), endIndex: n + 1 });
    expect([...r.order].sort((a, b) => a - b)).toEqual(Array.from({ length: n }, (_, i) => i + 1));
    expect(r.endArrivalAt).toBeGreaterThan(r.endAt);
  });

  it("leere Tour fährt direkt zum Endpunkt", () => {
    const r = optimizeScheduledTour({ matrix: [[0, 300], [300, 0]], departAt: T0, serviceS: [0], endIndex: 1 });
    expect(r).toMatchObject({ order: [], endAt: T0, endArrivalAt: T0 + 300_000 });
  });
});

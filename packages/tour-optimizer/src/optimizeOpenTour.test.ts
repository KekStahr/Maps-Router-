import { describe, expect, it } from "vitest";
import { optimizeOpenTour } from "./optimizeOpenTour";
import { solveExact } from "./exact/heldKarp";
import { pathCost } from "./matrix/pathCost";
import { randomMatrix } from "./testing/randomMatrix";

describe("optimizeOpenTour: Randfälle", () => {
  it("0 Stopps", () => {
    expect(optimizeOpenTour({ matrix: [[0]] })).toEqual({ order: [], totalS: 0 });
    expect(optimizeOpenTour({ matrix: [] })).toEqual({ order: [], totalS: 0 });
  });

  it("1 Stopp", () => {
    expect(optimizeOpenTour({ matrix: [[0, 42], [40, 0]] })).toEqual({ order: [1], totalS: 42 });
  });

  it("2 Stopps wählen die billigere Richtung", () => {
    const matrix = [[0, 5, 9], [5, 0, 1], [9, 50, 0]];
    expect(optimizeOpenTour({ matrix })).toEqual({ order: [1, 2], totalS: 6 });
  });

  it("lehnt einen ungültigen pinnedFirst ab", () => {
    expect(() => optimizeOpenTour({ matrix: [[0, 1], [1, 0]], pinnedFirst: 5 })).toThrow(RangeError);
  });
});

describe("optimizeOpenTour: pinnedFirst", () => {
  it.each([4, 14])("bleibt bei %i Stopps erster Halt (exakt und Heuristik)", (n) => {
    const matrix = randomMatrix(n, 11, 0.5);
    for (const pinned of [1, Math.ceil(n / 2), n]) {
      const { order, totalS } = optimizeOpenTour({ matrix, pinnedFirst: pinned });
      expect(order[0]).toBe(pinned);
      expect([...order].sort((a, b) => a - b)).toEqual(Array.from({ length: n }, (_, i) => i + 1));
      expect(totalS).toBeCloseTo(pathCost(matrix, order), 9);
    }
  });

  it("ist bei Zwang nie besser als ohne Zwang", () => {
    const matrix = randomMatrix(8, 2, 0.5);
    const free = optimizeOpenTour({ matrix }).totalS;
    expect(optimizeOpenTour({ matrix, pinnedFirst: 8 }).totalS).toBeGreaterThanOrEqual(free - 1e-9);
  });
});

describe("optimizeOpenTour: asymmetrisch", () => {
  it("nutzt die schnelle Richtung einer Einbahnstraße", () => {
    // Stopps liegen auf einer Linie; Richtung 3 -> 2 -> 1 ist schnell, die andere langsam.
    const matrix = [
      [0, 30, 20, 10],
      [30, 0, 500, 500],
      [30, 1, 0, 500],
      [30, 1, 1, 0],
    ];
    const { order, totalS } = optimizeOpenTour({ matrix });
    expect(order).toEqual([3, 2, 1]);
    expect(totalS).toBe(12);
  });

  it("Heuristik (12 Stopps) bleibt nahe am Optimum bei starker Asymmetrie", () => {
    const matrix = randomMatrix(12, 21, 2);
    const heuristic = optimizeOpenTour({ matrix }).totalS;
    // Referenz: Held-Karp läuft hier ausnahmsweise auch bei n=12 (kurz genug für einen Test).
    expect(heuristic / pathCost(matrix, solveExact(matrix))).toBeLessThan(1.08);
  });
});

describe("optimizeOpenTour: Geschwindigkeit", () => {
  it("25 Stopps in unter 250 ms (typisch ~10 ms, Puffer für volle Testläufe)", () => {
    const matrix = randomMatrix(25, 99, 0.4);
    optimizeOpenTour({ matrix }); // Aufwärmen (JIT)
    const t0 = Date.now();
    const { order } = optimizeOpenTour({ matrix });
    const ms = Date.now() - t0;
    expect(order).toHaveLength(25);
    expect(ms).toBeLessThan(250);
  });
});

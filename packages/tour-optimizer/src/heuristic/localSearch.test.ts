import { describe, expect, it } from "vitest";
import { solveExact } from "../exact/heldKarp";
import { pathCost } from "../matrix/pathCost";
import { randomMatrix } from "../testing/randomMatrix";
import { solveHeuristic } from "./localSearch";

describe("solveHeuristic", () => {
  it("liegt bei 9 Stopps im Mittel nur wenige Prozent über dem Optimum", () => {
    let ratioSum = 0;
    let worst = 1;
    const runs = 40;
    for (let seed = 1; seed <= runs; seed++) {
      const m = randomMatrix(9, seed, seed % 2 === 0 ? 0.6 : 0);
      const ratio = pathCost(m, solveHeuristic(m)) / pathCost(m, solveExact(m));
      ratioSum += ratio;
      worst = Math.max(worst, ratio);
    }
    expect(ratioSum / runs).toBeLessThan(1.02);
    expect(worst).toBeLessThan(1.08);
  });

  it("ist deterministisch", () => {
    const m = randomMatrix(15, 3, 0.4);
    expect(solveHeuristic(m)).toEqual(solveHeuristic(m));
  });

  it("liefert eine gültige Permutation", () => {
    const order = solveHeuristic(randomMatrix(14, 8, 0.3));
    expect([...order].sort((a, b) => a - b)).toEqual(Array.from({ length: 14 }, (_, i) => i + 1));
  });
});

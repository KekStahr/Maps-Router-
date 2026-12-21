import { describe, expect, it } from "vitest";
import { pathCost } from "../matrix/pathCost";
import { randomMatrix } from "../testing/randomMatrix";
import { solveExact } from "./heldKarp";

/** Brute force als Gegenprobe: alle Permutationen durchprobieren. */
function bruteForce(matrix: number[][]): number {
  const n = matrix.length - 1;
  let best = Infinity;
  const walk = (order: number[], left: number[]): void => {
    if (left.length === 0) best = Math.min(best, pathCost(matrix, order));
    left.forEach((s, i) => walk([...order, s], left.filter((_, k) => k !== i)));
  };
  walk([], Array.from({ length: n }, (_, i) => i + 1));
  return best;
}

describe("solveExact (Held-Karp)", () => {
  it("findet das gleiche Optimum wie Brute Force, auch asymmetrisch", () => {
    for (let seed = 1; seed <= 20; seed++) {
      const m = randomMatrix(6, seed, 0.8);
      expect(pathCost(m, solveExact(m))).toBeCloseTo(bruteForce(m), 6);
    }
  });

  it("besucht jeden Stopp genau einmal", () => {
    const order = solveExact(randomMatrix(10, 5, 0.5));
    expect([...order].sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it("respektiert Einbahnstraßen: 1 -> 2 billig, 2 -> 1 teuer", () => {
    const m = [
      [0, 10, 10],
      [10, 0, 1],
      [10, 100, 0],
    ];
    expect(solveExact(m)).toEqual([1, 2]);
  });
});

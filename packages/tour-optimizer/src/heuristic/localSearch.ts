import { cell } from "../matrix/cell";
import { pathCost } from "../matrix/pathCost";
import { nearestNeighbor } from "./nearestNeighbor";
import { improveByOrOpt } from "./orOpt";
import { improveByTwoOpt } from "./twoOpt";

type Matrix = readonly (readonly number[])[];

/** Mehr Startvarianten bringen kaum Qualität, kosten aber Zeit. */
const MAX_STARTS = 4;

/** Die nächsten Stopps vom Start aus (billigste zuerst, Gleichstand: kleiner Index). */
function nearestFirstStops(matrix: Matrix, count: number): number[] {
  const stops = Array.from({ length: matrix.length - 1 }, (_, i) => i + 1);
  return stops
    .sort((a, b) => cell(matrix, 0, a) - cell(matrix, 0, b) || a - b)
    .slice(0, count);
}

/** Verbessert, bis weder 2-opt noch Or-opt etwas findet (lokales Optimum). */
function descend(matrix: Matrix, order: number[]): void {
  while (improveByTwoOpt(matrix, order) || improveByOrOpt(matrix, order)) {
    // weiter, solange es besser wird
  }
}

/**
 * Heuristik für größere Touren: Nearest-Neighbor mit den nächsten Startvarianten,
 * jeweils mit 2-opt + Or-opt verbessert, der beste Weg gewinnt. Deterministisch.
 */
export function solveHeuristic(matrix: Matrix): number[] {
  const n = matrix.length - 1;
  let best: number[] = [];
  let bestCost = Infinity;
  for (const first of nearestFirstStops(matrix, MAX_STARTS)) {
    const order = nearestNeighbor(matrix, first);
    descend(matrix, order);
    const cost = pathCost(matrix, order);
    if (cost < bestCost - 1e-9) {
      bestCost = cost;
      best = order;
    }
  }
  return best;
}

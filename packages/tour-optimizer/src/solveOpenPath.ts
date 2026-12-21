import { solveExact } from "./exact/heldKarp";
import { solveHeuristic } from "./heuristic/localSearch";

type Matrix = readonly (readonly number[])[];

/** Bis zu dieser Stoppzahl rechnen wir exakt, darüber mit der Heuristik. */
export const EXACT_LIMIT = 10;

/** Wählt Verfahren nach Größe. Start = Index 0, Ergebnis = Stopp-Indizes. */
export function solveOpenPath(matrix: Matrix): number[] {
  const n = matrix.length - 1;
  if (n <= 0) return [];
  if (n === 1) return [1];
  return n <= EXACT_LIMIT ? solveExact(matrix) : solveHeuristic(matrix);
}

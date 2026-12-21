import { cell } from "../matrix/cell";

type Matrix = readonly (readonly number[])[];

/**
 * Startlösung: vom Start aus immer zum nächsten unbesuchten Stopp.
 * `firstStop` erzwingt den ersten Halt (für die Mehrfachstarts); Gleichstand -> kleinster Index.
 */
export function nearestNeighbor(matrix: Matrix, firstStop: number): number[] {
  const n = matrix.length - 1;
  const visited = new Set<number>([firstStop]);
  const order = [firstStop];
  let current = firstStop;
  while (order.length < n) {
    let best = -1;
    let bestCost = Infinity;
    for (let stop = 1; stop <= n; stop++) {
      if (visited.has(stop)) continue;
      const c = cell(matrix, current, stop);
      if (c < bestCost) {
        bestCost = c;
        best = stop;
      }
    }
    visited.add(best);
    order.push(best);
    current = best;
  }
  return order;
}

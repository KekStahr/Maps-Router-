import { cell } from "./cell";

type Matrix = readonly (readonly number[])[];

/** Kosten eines offenen Wegs: Start (Index 0) -> order[0] -> ... -> order[last]. Kein Rückweg. */
export function pathCost(matrix: Matrix, order: readonly number[]): number {
  let total = 0;
  let previous = 0;
  for (const stop of order) {
    total += cell(matrix, previous, stop);
    previous = stop;
  }
  return total;
}

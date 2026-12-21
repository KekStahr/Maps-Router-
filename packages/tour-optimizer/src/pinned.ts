import { cell } from "./matrix/cell";
import { solveOpenPath } from "./solveOpenPath";

type Matrix = readonly (readonly number[])[];

/**
 * Löst die Tour mit festem erstem Halt: der feste Stopp wird zum neuen "Start",
 * der Rest wird frei sortiert. Die Fahrt Start -> fester Stopp ist Fixkosten.
 */
export function solveWithPinnedFirst(matrix: Matrix, pinned: number): number[] {
  const others: number[] = [];
  for (let stop = 1; stop < matrix.length; stop++) if (stop !== pinned) others.push(stop);
  const indices = [pinned, ...others]; // Teilproblem-Index -> Original-Index
  const sub = indices.map((from) => indices.map((to) => cell(matrix, from, to)));
  const rest = solveOpenPath(sub).map((i) => indices[i] as number);
  return [pinned, ...rest];
}

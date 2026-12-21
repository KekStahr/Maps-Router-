import { pathCost } from "./matrix/pathCost";
import { solveWithPinnedFirst } from "./pinned";
import { solveOpenPath } from "./solveOpenPath";
import type { TourInput, TourResult } from "./types";

/**
 * Beste Reihenfolge für eine OFFENE Tour: ab Techniker-Position (Index 0)
 * alle Stopps besuchen, keine Rückfahrt. Optional bleibt ein Stopp fest der erste.
 */
export function optimizeOpenTour(input: TourInput): TourResult {
  const { matrix, pinnedFirst } = input;
  const n = matrix.length - 1;
  if (n <= 0) return { order: [], totalS: 0 };
  if (pinnedFirst !== undefined && (!Number.isInteger(pinnedFirst) || pinnedFirst < 1 || pinnedFirst > n)) {
    throw new RangeError(`pinnedFirst ${pinnedFirst} ist kein Stopp-Index (1..${n})`);
  }
  const order =
    pinnedFirst === undefined ? solveOpenPath(matrix) : solveWithPinnedFirst(matrix, pinnedFirst);
  return { order, totalS: pathCost(matrix, order) };
}

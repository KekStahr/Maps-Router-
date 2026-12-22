import { optimizeOpenTour } from "../optimizeOpenTour";
import { improveScheduled } from "./improveScheduled";
import { isCheaper, scheduledCost } from "./scheduledCost";
import { scheduleTour } from "./scheduleTour";
import type { ScheduledTourInput, ScheduledTourResult } from "./types";

/** Bis hierhin wird jede Reihenfolge durchprobiert (8! = 40320). */
const EXACT_MAX_STOPS = 8;

/** Alle Reihenfolgen der Stopps `rest`, nach `head`, in fester (lexikografischer) Reihenfolge. */
function* permutations(head: number[], rest: number[]): Generator<number[]> {
  if (rest.length === 0) return yield head;
  for (let i = 0; i < rest.length; i++) {
    yield* permutations([...head, rest[i] as number], [...rest.slice(0, i), ...rest.slice(i + 1)]);
  }
}

/**
 * Reihenfolge mit den besten Zeiten: erst möglichst wenig Verspätung bei Kundenterminen, dann wenig Überstunden,
 * dann frühestes Ende. Bis 8 Stopps exakt, darüber Start aus `optimizeOpenTour` und Verbesserung unter den Zeitkosten.
 */
export function optimizeScheduledTour(input: ScheduledTourInput): ScheduledTourResult {
  const { pinnedFirst, ...base } = input;
  // Mit Endpunkt ist die letzte Matrix-Zeile kein Stopp.
  const n = input.matrix.length - 1 - (input.endIndex === undefined ? 0 : 1);
  if (n <= 0) return { order: [], ...scheduleTour({ ...base, order: [] }) };
  if (pinnedFirst !== undefined && (!Number.isInteger(pinnedFirst) || pinnedFirst < 1 || pinnedFirst > n)) {
    throw new RangeError(`pinnedFirst ${pinnedFirst} ist kein Stopp-Index (1..${n})`);
  }
  const fixed = pinnedFirst === undefined ? 0 : 1;
  const stops = Array.from({ length: n }, (_, i) => i + 1);
  let order: number[];
  if (n <= EXACT_MAX_STOPS) {
    const head = pinnedFirst === undefined ? [] : [pinnedFirst];
    let bestCost: number[] | undefined;
    order = stops;
    for (const candidate of permutations(head, stops.filter((s) => s !== pinnedFirst))) {
      const c = scheduledCost(scheduleTour({ ...base, order: candidate }), base.shiftEndMs);
      if (bestCost === undefined || isCheaper(c, bestCost)) {
        bestCost = c;
        order = candidate;
      }
    }
  } else {
    const square = input.endIndex === undefined ? base.matrix : base.matrix.slice(0, n + 1).map((row) => row.slice(0, n + 1));
    const seed = optimizeOpenTour({ matrix: square, ...(pinnedFirst !== undefined && { pinnedFirst }) }).order;
    order = improveScheduled(input, seed, fixed);
  }
  return { order, ...scheduleTour({ ...base, order }) };
}

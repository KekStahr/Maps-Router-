import { isCheaper, scheduledCost } from "./scheduledCost";
import { scheduleTour } from "./scheduleTour";
import type { ScheduledTourInput } from "./types";

/** Alle Nachbarn: Teilstück umdrehen (2-opt) und 1-3 Stopps umsetzen (Or-opt). `fixed` Stopps vorn bleiben. */
function* neighbours(order: readonly number[], fixed: number): Generator<number[]> {
  const n = order.length;
  for (let i = fixed; i < n - 1; i++) {
    for (let j = i + 1; j < n; j++) {
      yield [...order.slice(0, i), ...order.slice(i, j + 1).reverse(), ...order.slice(j + 1)];
    }
  }
  for (let len = 1; len <= 3; len++) {
    for (let i = fixed; i + len <= n; i++) {
      const segment = order.slice(i, i + len);
      const rest = [...order.slice(0, i), ...order.slice(i + len)];
      for (let k = fixed; k <= rest.length; k++) {
        if (k === i) continue;
        yield [...rest.slice(0, k), ...segment, ...rest.slice(k)];
      }
    }
  }
}

/** Verbessert eine Reihenfolge unter den Zeitkosten, bis kein Nachbar mehr besser ist. Deterministisch. */
export function improveScheduled(input: ScheduledTourInput, start: readonly number[], fixed: number): number[] {
  const cost = (order: readonly number[]) => scheduledCost(scheduleTour({ ...input, order }), input.shiftEndMs);
  let best = [...start];
  let bestCost = cost(best);
  for (let improved = true; improved; ) {
    improved = false;
    for (const candidate of neighbours(best, fixed)) {
      const c = cost(candidate);
      if (isCheaper(c, bestCost)) {
        best = candidate;
        bestCost = c;
        improved = true;
        break;
      }
    }
  }
  return best;
}

import { cell } from "../matrix/cell";

type Matrix = readonly (readonly number[])[];

/**
 * Exakte Lösung (Held-Karp, dynamische Programmierung) für den offenen Weg:
 * Start = Index 0, alle Stopps 1..n genau einmal, kein Rückweg. Für n <= 10 gedacht.
 * Arbeitet mit gerichteten Kosten, also auch bei Einbahnstraßen korrekt.
 */
export function solveExact(matrix: Matrix): number[] {
  const n = matrix.length - 1;
  if (n <= 0) return [];
  const full = (1 << n) - 1;
  // dp[mask * n + last]: billigster Weg vom Start über die Stopps in mask, endend bei last (0-basiert)
  const dp = new Float64Array((full + 1) * n).fill(Infinity);
  const parent = new Int8Array((full + 1) * n).fill(-1);

  for (let j = 0; j < n; j++) dp[(1 << j) * n + j] = cell(matrix, 0, j + 1);

  for (let mask = 1; mask <= full; mask++) {
    for (let last = 0; last < n; last++) {
      const here = dp[mask * n + last] ?? Infinity;
      if (!(mask & (1 << last)) || here === Infinity) continue;
      for (let next = 0; next < n; next++) {
        if (mask & (1 << next)) continue;
        const key = (mask | (1 << next)) * n + next;
        const candidate = here + cell(matrix, last + 1, next + 1);
        if (candidate < (dp[key] ?? Infinity)) {
          dp[key] = candidate;
          parent[key] = last;
        }
      }
    }
  }
  return rebuildOrder(dp, parent, n, full);
}

/** Läuft von der besten Endstation rückwärts durch die Elternzeiger. */
function rebuildOrder(dp: Float64Array, parent: Int8Array, n: number, full: number): number[] {
  let best = 0;
  for (let j = 1; j < n; j++) {
    if ((dp[full * n + j] ?? Infinity) < (dp[full * n + best] ?? Infinity)) best = j;
  }
  const order: number[] = [];
  let mask = full;
  let last = best;
  while (last !== -1) {
    order.push(last + 1);
    const before = parent[mask * n + last] ?? -1;
    mask &= ~(1 << last);
    last = before;
  }
  return order.reverse();
}

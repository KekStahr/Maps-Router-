import { cheapestInsertion, inserted } from "./construct";
import type { State } from "./state";

const removed = (seq: readonly number[], i: number) => [...seq.slice(0, i), ...seq.slice(i + 1)];
const swapped = (seq: readonly number[], i: number, j: number) => {
  const next = [...seq];
  next[i] = seq[j] as number;
  next[j] = seq[i] as number;
  return next;
};
const reversed = (seq: readonly number[], i: number, j: number) => [...seq.slice(0, i), ...seq.slice(i, j + 1).reverse(), ...seq.slice(j + 1)];

/** Innerhalb einer Tour: Stopp umsetzen, zwei tauschen, Teilstück umdrehen (2-opt). Längen werden live gelesen. */
function intraRoute(state: State, t: number): boolean {
  let any = false;
  const seq = () => state.routes[t] as number[];
  for (let i = 0; i < seq().length; i++) {
    for (let j = 0; j < seq().length; j++) {
      if (i === j) continue;
      const s = seq();
      if (state.tryApply([[t, inserted(removed(s, i), j, s[i] as number)]])) any = true;
      if (i < j && j < seq().length && state.tryApply([[t, swapped(seq(), i, j)]])) any = true;
      if (i + 1 < j && j < seq().length && state.tryApply([[t, reversed(seq(), i, j)]])) any = true;
    }
  }
  return any;
}

/** Zwischen zwei Touren: Stopp von a nach b verschieben, oder je einen Stopp tauschen. */
function interRoute(state: State, a: number, b: number): boolean {
  let any = false;
  for (let i = 0; i < (state.routes[a] as number[]).length; i++) {
    for (let j = 0; j <= (state.routes[b] as number[]).length; j++) {
      const from = state.routes[a] as number[];
      const to = state.routes[b] as number[];
      const x = from[i];
      if (x === undefined) break;
      if (state.tryApply([[a, removed(from, i)], [b, inserted(to, j, x)]])) {
        any = true;
        continue;
      }
      const y = to[j];
      if (y !== undefined) {
        const nextFrom = [...from];
        nextFrom[i] = y;
        const nextTo = [...to];
        nextTo[j] = x;
        if (state.tryApply([[a, nextFrom], [b, nextTo]])) any = true;
      }
    }
  }
  return any;
}

/** Lokale Suche bis kein Schritt mehr hilft. `order` = Reihenfolge der Techniker (gemischt per Seed). */
export function improve(state: State, order: readonly number[]): void {
  for (let improved = true; improved; ) {
    improved = cheapestInsertion(state);
    for (const t of order) if (intraRoute(state, t)) improved = true;
    for (const a of order) for (const b of order) if (a !== b && interRoute(state, a, b)) improved = true;
  }
}

import { isBetter, type State, type Trial } from "./state";

export const inserted = (seq: readonly number[], pos: number, x: number) => [...seq.slice(0, pos), x, ...seq.slice(pos)];

/**
 * Billigstes Einfügen: immer den offenen Stopp an die Stelle (Techniker, Position) setzen, die am wenigsten kostet,
 * solange das irgendwo ohne Verspätung und ohne Überstunden geht. Gibt zurück, ob etwas eingeplant wurde.
 */
export function cheapestInsertion(state: State): boolean {
  let any = false;
  for (;;) {
    let best: Trial | null = null;
    for (const u of state.unassigned) {
      for (let t = 0; t < state.routes.length; t++) {
        const seq = state.routes[t] as number[];
        for (let pos = 0; pos <= seq.length; pos++) {
          const trial = state.evaluate([[t, inserted(seq, pos, u)]], u);
          if (trial && (!best || isBetter(trial.cost, best.cost))) best = trial;
        }
      }
    }
    if (!best) return any;
    state.apply(best);
    any = true;
  }
}

/** Stopps der Reihe nach je an ihre billigste zulässige Stelle setzen (für Neuaufbau mit zufälliger Reihenfolge). */
export function insertInOrder(state: State, stops: readonly number[]): void {
  for (const u of stops) {
    let best: Trial | null = null;
    for (let t = 0; t < state.routes.length; t++) {
      const seq = state.routes[t] as number[];
      for (let pos = 0; pos <= seq.length; pos++) {
        const trial = state.evaluate([[t, inserted(seq, pos, u)]], u);
        if (trial && (!best || isBetter(trial.cost, best.cost))) best = trial;
      }
    }
    if (best) state.apply(best);
  }
}

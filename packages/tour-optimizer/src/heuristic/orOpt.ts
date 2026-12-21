import { pathCost } from "../matrix/pathCost";

type Matrix = readonly (readonly number[])[];

const MAX_SEGMENT = 3;

/**
 * Or-opt: schneidet 1 bis 3 Stopps am Stück heraus und setzt sie
 * (vorwärts oder umgekehrt) an anderer Stelle wieder ein.
 * Kosten werden komplett neu berechnet, damit Einbahnstraßen stimmen.
 * Gibt true zurück, wenn `order` verbessert wurde (erste Verbesserung).
 */
export function improveByOrOpt(matrix: Matrix, order: number[]): boolean {
  const base = pathCost(matrix, order);
  const candidate: number[] = new Array(order.length);
  for (let len = 1; len <= Math.min(MAX_SEGMENT, order.length - 1); len++) {
    for (let from = 0; from + len <= order.length; from++) {
      const rest = [...order.slice(0, from), ...order.slice(from + len)];
      for (let at = 0; at <= rest.length; at++) {
        if (at === from) continue; // gleiche Position wie vorher
        for (const reversed of [false, true]) {
          fillCandidate(candidate, rest, order, from, len, at, reversed);
          if (pathCost(matrix, candidate) < base - 1e-9) {
            order.splice(0, order.length, ...candidate);
            return true;
          }
        }
      }
    }
  }
  return false;
}

/** Baut: rest[0..at) + Segment (ggf. umgekehrt) + rest[at..). */
function fillCandidate(
  out: number[], rest: readonly number[], order: readonly number[],
  from: number, len: number, at: number, reversed: boolean,
): void {
  let w = 0;
  for (let k = 0; k < at; k++) out[w++] = rest[k] as number;
  for (let k = 0; k < len; k++) out[w++] = order[reversed ? from + len - 1 - k : from + k] as number;
  for (let k = at; k < rest.length; k++) out[w++] = rest[k] as number;
}

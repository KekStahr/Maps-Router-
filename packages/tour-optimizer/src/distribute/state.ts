import { evalRoute, feasible, type RouteStats } from "./route";
import type { DistributeToursInput } from "./types";

/**
 * Gewicht der Ausgewogenheit: Kosten = Fahrzeit + BALANCE_WEIGHT * (längster minus kürzester Arbeitstag).
 * 1/3: 30 Minuten Unterschied zwischen zwei Technikern kosten so viel wie 10 Minuten mehr Fahrt.
 */
export const BALANCE_WEIGHT = 1 / 3;

/** Lexikografisch: [offene Stopps, Verspätung (s), Überstunden (s), Fahrzeit + Ausgewogenheit (s)]. */
export type Cost = readonly [number, number, number, number];

const EPS = 1e-6;
export function isBetter(a: Cost, b: Cost): boolean {
  for (let i = 0; i < 4; i++) {
    const x = a[i] as number;
    const y = b[i] as number;
    if (Math.abs(x - y) > EPS) return x < y;
  }
  return false;
}

export function costOf(stats: readonly RouteStats[], unassigned: number): Cost {
  let late = 0;
  let over = 0;
  let drive = 0;
  let min = Infinity;
  let max = -Infinity;
  for (const s of stats) {
    late += s.lateS;
    over += s.overS;
    drive += s.driveS;
    min = Math.min(min, s.workS);
    max = Math.max(max, s.workS);
  }
  return [unassigned, late, over, drive + BALANCE_WEIGHT * (stats.length > 0 ? max - min : 0)];
}

export type Changes = readonly (readonly [number, number[]])[];
export interface Trial {
  readonly changes: Changes;
  readonly placed: number | undefined;
  readonly stats: RouteStats[];
  readonly cost: Cost;
}

/** Aktuelle Lösung: Touren als Stopp-Indizes, ihre Kennzahlen und die noch offenen Stopps. */
export class State {
  readonly routes: number[][];
  readonly stats: RouteStats[];
  unassigned: number[];
  cost: Cost;

  constructor(readonly input: DistributeToursInput, routes: number[][], unassigned: number[]) {
    this.routes = routes;
    this.stats = routes.map((seq, t) => evalRoute(input, t, seq));
    this.unassigned = unassigned;
    this.cost = costOf(this.stats, unassigned.length);
  }

  /** Kosten nach den Änderungen, oder null wenn eine Tour Termin oder Schicht reißt. `placed` = eingeplanter offener Stopp. */
  evaluate(changes: Changes, placed?: number): Trial | null {
    const stats = [...this.stats];
    for (const [t, seq] of changes) {
      const s = evalRoute(this.input, t, seq);
      if (!feasible(s)) return null;
      stats[t] = s;
    }
    return { changes, placed, stats, cost: costOf(stats, this.unassigned.length - (placed === undefined ? 0 : 1)) };
  }

  apply(trial: Trial): void {
    for (const [t, seq] of trial.changes) {
      this.routes[t] = seq;
      this.stats[t] = trial.stats[t] as RouteStats;
    }
    if (trial.placed !== undefined) this.unassigned = this.unassigned.filter((u) => u !== trial.placed);
    this.cost = trial.cost;
  }

  /** Übernimmt die Änderungen, wenn sie zulässig und billiger sind. */
  tryApply(changes: Changes, placed?: number): boolean {
    const trial = this.evaluate(changes, placed);
    if (!trial || !isBetter(trial.cost, this.cost)) return false;
    this.apply(trial);
    return true;
  }
}

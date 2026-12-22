import { describe, expect, it } from "vitest";
import { scheduleTour } from "../schedule/scheduleTour";
import { randomMatrix, seededRandom } from "../testing/randomMatrix";
import { distributeTours } from "./distributeTours";
import { evalRoute, feasible } from "./route";
import { costOf, isBetter, type Cost } from "./state";
import type { DistributeStop, DistributeTechnician, DistributeToursInput, DistributeToursResult } from "./types";

const H = 3600_000;
const T0 = 8 * H;
const tech = (id: string, startIndex: number, extra: Partial<DistributeTechnician> = {}): DistributeTechnician => ({
  id, startIndex, endIndex: startIndex, shiftStartMs: T0, shiftEndMs: T0 + 8 * H, ...extra,
});

/** Kosten eines Ergebnisses, nachgerechnet aus den Reihenfolgen. */
function costOfResult(input: DistributeToursInput, r: DistributeToursResult): Cost {
  const index = new Map(input.stops.map((s, i) => [s.id, i]));
  const stats = r.assignments.map((a, t) => evalRoute(input, t, a.order.map((id) => index.get(id) as number)));
  expect(stats.every(feasible)).toBe(true);
  return costOf(stats, r.unassigned.length);
}

function* permutations(items: number[]): Generator<number[]> {
  if (items.length <= 1) return yield items;
  for (let i = 0; i < items.length; i++) {
    for (const rest of permutations([...items.slice(0, i), ...items.slice(i + 1)])) yield [items[i] as number, ...rest];
  }
}

/** Alle Zuordnungen (Techniker 0, 1 oder offen) und alle Reihenfolgen: das echte Optimum. */
function bruteForce(input: DistributeToursInput): Cost {
  const n = input.stops.length;
  let best: Cost | undefined;
  for (let code = 0; code < 3 ** n; code++) {
    const groups: number[][] = [[], [], []];
    for (let i = 0, c = code; i < n; i++, c = Math.floor(c / 3)) (groups[c % 3] as number[]).push(i);
    const [g0, g1, open] = groups as [number[], number[], number[]];
    const ok0 = [...permutations(g0)].map((p) => evalRoute(input, 0, p)).filter(feasible);
    const ok1 = [...permutations(g1)].map((p) => evalRoute(input, 1, p)).filter(feasible);
    for (const a of ok0) for (const b of ok1) {
      const c = costOf([a, b], open.length);
      if (!best || isBetter(c, best)) best = c;
    }
  }
  return best as Cost;
}

/** Zwei Techniker (Matrix-Index 0 und 1, Tagesende am Start) und n Stopps, teils mit Termin. */
function instance(seed: number, n: number, shiftH: number): DistributeToursInput {
  const rnd = seededRandom(seed * 7919);
  const stops: DistributeStop[] = Array.from({ length: n }, (_, i) => {
    const from = T0 + Math.floor(rnd() * 5) * H;
    return {
      id: `s${i}`, matrixIndex: i + 2, serviceS: 1800 + Math.floor(rnd() * 4) * 900,
      ...(rnd() < 0.4 && { window: { fromMs: from, toMs: from + 2 * H } }),
    };
  });
  return {
    matrix: randomMatrix(n + 1, seed),
    technicians: [tech("a", 0, { shiftEndMs: T0 + shiftH * H, breakS: 1800 }), tech("b", 1, { shiftEndMs: T0 + shiftH * H })],
    stops,
  };
}

describe("distributeTours", () => {
  it("Zeiten einer Tour stimmen mit scheduleTour überein", () => {
    const input = instance(3, 5, 9);
    const out: { id: string; startAt: number }[] = [];
    evalRoute(input, 0, [0, 1, 2, 3, 4], out as never);
    // Für scheduleTour liegt der Start des Technikers auf Index 0: das ist hier schon so.
    const ref = scheduleTour({
      matrix: input.matrix, order: [2, 3, 4, 5, 6], departAt: T0, breakS: 1800,
      serviceS: [0, 0, ...input.stops.map((s) => s.serviceS)], windows: [undefined, undefined, ...input.stops.map((s) => s.window)],
    });
    expect(out.map((s) => s.startAt)).toEqual(ref.stops.map((s) => s.startAt));
  });

  it("liegt auf kleinen Fällen höchstens 5 % über dem Optimum (Brute Force)", () => {
    for (let seed = 1; seed <= 12; seed++) {
      const input = instance(seed, seed % 2 === 0 ? 6 : 5, seed % 3 === 0 ? 4 : 8);
      const got = costOfResult(input, distributeTours(input));
      const opt = bruteForce(input);
      expect(got.slice(0, 3), `seed ${seed}`).toEqual(opt.slice(0, 3));
      expect(got[3], `seed ${seed}`).toBeLessThanOrEqual(opt[3] * 1.05 + 1e-6);
    }
  });

  it("hält Termine, wenn es geht", () => {
    // Vier Stopps auf einer Linie, Termine in umgekehrter Reihenfolge der Entfernung.
    const matrix = [0, 1, 2, 3, 4].map((i) => [0, 1, 2, 3, 4].map((j) => Math.abs(i - j) * 600));
    const stops = [1, 2, 3, 4].map((m) => ({
      id: `s${m}`, matrixIndex: m, serviceS: 1800, window: { fromMs: T0 + (5 - m) * H, toMs: T0 + (5 - m) * H + 1800_000 },
    }));
    const r = distributeTours({ matrix, technicians: [tech("a", 0)], stops });
    expect(r.unassigned).toEqual([]);
    expect(r.assignments[0]?.order).toEqual(["s4", "s3", "s2", "s1"]);
    expect(r.assignments[0]?.schedule.every((s) => s.lateS === 0)).toBe(true);
  });

  it("teilt zwei gleiche Gruppen gerecht auf", () => {
    // Depot 0 in der Mitte, Gruppe links (1-4) und rechts (5-8), je 20 min vom Depot.
    const x = [0, -20, -21, -22, -23, 20, 21, 22, 23];
    const matrix = x.map((a) => x.map((b) => Math.abs(a - b) * 60));
    const stops = x.slice(1).map((_, i) => ({ id: `s${i + 1}`, matrixIndex: i + 1, serviceS: 1800 }));
    const r = distributeTours({ matrix, technicians: [tech("a", 0), tech("b", 0)], stops });
    const groups = r.assignments.map((a) => [...a.order].sort().join(","));
    expect(groups.sort()).toEqual(["s1,s2,s3,s4", "s5,s6,s7,s8"]);
    expect(r.assignments[0]?.workMinutes).toBe(r.assignments[1]?.workMinutes);
  });

  it("Termin, den niemand schafft: offen mit Grund 'window'; zu viel Arbeit: 'shift'", () => {
    const matrix = [[0, 3600, 600], [3600, 0, 600], [600, 600, 0]];
    const tooEarly = { id: "fern", matrixIndex: 1, serviceS: 600, window: { fromMs: T0, toMs: T0 + 1800_000 } };
    const big = { id: "gross", matrixIndex: 2, serviceS: 9 * 3600 };
    const r = distributeTours({ matrix, technicians: [tech("a", 0)], stops: [tooEarly, big] });
    expect(r.unassigned).toEqual([{ stopId: "fern", reason: "window" }, { stopId: "gross", reason: "shift" }]);
    expect(r.assignments).toEqual([{ technicianId: "a", order: [], schedule: [], endAt: T0, workMinutes: 0 }]);
  });

  it("60 Stopps und 10 Techniker: schnell, vollständig, gleiches Ergebnis bei gleichem Seed", () => {
    const n = 60;
    const rnd = seededRandom(42);
    const input: DistributeToursInput = {
      matrix: randomMatrix(n + 9, 11),
      technicians: Array.from({ length: 10 }, (_, i) => tech(`t${i}`, i, { breakS: 1800 })),
      stops: Array.from({ length: n }, (_, i) => ({
        id: `s${i}`, matrixIndex: i + 10, serviceS: 2700,
        ...(rnd() < 0.3 && { window: { fromMs: T0 + 2 * H, toMs: T0 + 5 * H } }),
      })),
    };
    const t0 = Date.now();
    const r = distributeTours(input);
    expect(Date.now() - t0).toBeLessThan(1500);
    const placed = r.assignments.flatMap((a) => a.order).concat(r.unassigned.map((u) => u.stopId));
    expect(placed.sort()).toEqual(input.stops.map((s) => s.id).sort());
    expect(r.unassigned).toEqual([]);
    expect(distributeTours(input)).toEqual(r);
  });

  it("lehnt Indizes außerhalb der Matrix ab", () => {
    expect(() => distributeTours({ matrix: [[0]], technicians: [tech("a", 0)], stops: [{ id: "x", matrixIndex: 3, serviceS: 60 }] })).toThrow(RangeError);
  });
});

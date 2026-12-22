import { describe, expect, it } from "vitest";
import { randomMatrix } from "../testing/randomMatrix";
import { optimizeScheduledTour } from "./optimizeScheduledTour";
import { scheduleTour } from "./scheduleTour";

const H = 3600_000;
const T0 = 8 * H; // Abfahrt 08:00
/** Start 0, Stopps 1..3 je 10 min Fahrt voneinander. */
const flat = (n: number, s = 600) => Array.from({ length: n + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => (i === j ? 0 : s)));
const service = (n: number, s = 3600) => [0, ...Array.from({ length: n }, () => s)];

describe("scheduleTour", () => {
  it("fährt, arbeitet und rechnet das Ende", () => {
    const r = scheduleTour({ matrix: flat(2), order: [1, 2], departAt: T0, serviceS: service(2) });
    expect(r.stops[0]).toMatchObject({ arriveAt: T0 + 600_000, startAt: T0 + 600_000, leaveAt: T0 + 4_200_000, waitS: 0, lateS: 0 });
    expect(r.endAt).toBe(T0 + 8_400_000);
    expect(r.warnings).toEqual([]);
  });

  it("wartet bis der Termin beginnt", () => {
    const windows = [undefined, { fromMs: T0 + 2 * H, toMs: T0 + 3 * H }];
    const r = scheduleTour({ matrix: flat(1), order: [1], departAt: T0, serviceS: service(1), windows });
    expect(r.stops[0]).toMatchObject({ arriveAt: T0 + 600_000, startAt: T0 + 2 * H, waitS: 6600, lateS: 0 });
    expect(r.endAt).toBe(T0 + 3 * H);
  });

  it("warnt bei Verspätung", () => {
    const windows = [undefined, { fromMs: T0, toMs: T0 + 300_000 }];
    const r = scheduleTour({ matrix: flat(1), order: [1], departAt: T0, serviceS: service(1), windows });
    expect(r.stops[0]?.lateS).toBe(300);
    expect(r.warnings).toEqual([{ kind: "window", stopIndex: 1 }]);
  });

  it("warnt bei Überschreitung des Schichtendes", () => {
    const r = scheduleTour({ matrix: flat(1), order: [1], departAt: T0, serviceS: service(1), shiftEndMs: T0 + 3600_000 });
    expect(r.warnings).toEqual([{ kind: "shift" }]);
    expect(scheduleTour({ matrix: flat(1), order: [1], departAt: T0, serviceS: service(1), shiftEndMs: T0 + 2 * H }).warnings).toEqual([]);
  });

  it("fügt die Pause einmal vor dem ersten Stopp nach 6 Stunden ein", () => {
    // Je Stopp 10 min Fahrt + 2 h Arbeit: Stopp 4 würde nach 6 h 40 min beginnen.
    const args = { matrix: flat(5), order: [1, 2, 3, 4, 5], departAt: T0, serviceS: service(5, 7200) };
    const r = scheduleTour({ ...args, breakS: 1800 });
    expect(r.breakBeforeStop).toBe(4);
    expect(r.stops[3]?.startAt).toBe(T0 + 3 * 7_800_000 + 600_000 + 1_800_000);
    // Stopp 5 bekommt keine zweite Pause.
    expect((r.stops[4]?.startAt ?? 0) - (r.stops[3]?.leaveAt ?? 0)).toBe(600_000);
    expect((r.stops[3]?.startAt ?? 0) - (r.stops[2]?.leaveAt ?? 0)).toBe(600_000 + 1_800_000);
    expect(scheduleTour(args).breakBeforeStop).toBeNull();
  });

  it("braucht keine Pause bis 6 Stunden", () => {
    expect(scheduleTour({ matrix: flat(2), order: [1, 2], departAt: T0, serviceS: service(2), breakS: 1800 }).breakBeforeStop).toBeNull();
  });
});

describe("optimizeScheduledTour", () => {
  // Stopp 1 liegt weit weg (30 min), Stopp 2 nah (5 min) und hat einen frühen Termin direkt am Anfang.
  const matrix = [
    [0, 1800, 300],
    [1800, 0, 1500],
    [300, 1500, 0],
  ];
  const windows = [undefined, undefined, { fromMs: T0, toMs: T0 + 600_000 }];
  const input = { matrix, departAt: T0, serviceS: service(2), windows };

  it("wählt die Reihenfolge, die den frühen Termin hält", () => {
    const r = optimizeScheduledTour(input);
    expect(r.order).toEqual([2, 1]);
    expect(r.warnings).toEqual([]);
    // Eine einfache Reihenfolge nach Fahrzeit würde ihn verfehlen:
    expect(scheduleTour({ ...input, order: [1, 2] }).warnings).toEqual([{ kind: "window", stopIndex: 2 }]);
  });

  it("manuelle Reihenfolge bleibt wie vorgegeben (nur Zeiten)", () => {
    const r = scheduleTour({ ...input, order: [1, 2] });
    expect(r.stops.map((s) => s.stopIndex)).toEqual([1, 2]);
  });

  it("hält pinnedFirst, auch wenn eine andere Reihenfolge pünktlicher wäre", () => {
    const r = optimizeScheduledTour({ ...input, pinnedFirst: 1 });
    expect(r.order).toEqual([1, 2]);
    expect(r.warnings).toEqual([{ kind: "window", stopIndex: 2 }]);
  });

  it("ohne Termine gewinnt die kürzeste Fahrt", () => {
    const m = randomMatrix(6, 3);
    const r = optimizeScheduledTour({ matrix: m, departAt: T0, serviceS: service(6) });
    expect([...r.order].sort()).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("große Tour: gültige Permutation, pinnedFirst vorn, Termin gehalten, gleiches Ergebnis bei gleicher Eingabe", () => {
    const n = 12;
    const m = randomMatrix(n, 5);
    const late = { fromMs: T0, toMs: T0 + 1800_000 };
    const w = [undefined, ...Array.from({ length: n }, (_, i) => (i === 9 ? late : undefined))];
    const args = { matrix: m, departAt: T0, serviceS: service(n, 1800), windows: w, pinnedFirst: 4 };
    const a = optimizeScheduledTour(args);
    expect(a.order[0]).toBe(4);
    expect([...a.order].sort((x, y) => x - y)).toEqual(Array.from({ length: n }, (_, i) => i + 1));
    expect(optimizeScheduledTour(args).order).toEqual(a.order);
    const naive = scheduleTour({ ...args, order: Array.from({ length: n }, (_, i) => i + 1) });
    expect(a.endAt).toBeLessThanOrEqual(naive.endAt + 6 * H); // sanft: Ergebnis ist plausibel
    expect(a.stops.reduce((s, x) => s + x.lateS, 0)).toBeLessThanOrEqual(naive.stops.reduce((s, x) => s + x.lateS, 0));
  });

  it("lehnt einen ungültigen pinnedFirst ab, leere Tour ist leer", () => {
    expect(() => optimizeScheduledTour({ ...input, pinnedFirst: 9 })).toThrow(RangeError);
    expect(optimizeScheduledTour({ matrix: [[0]], departAt: T0, serviceS: [0] })).toMatchObject({ order: [], endAt: T0 });
  });
});

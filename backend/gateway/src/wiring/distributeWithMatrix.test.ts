import { describe, expect, it, vi } from "vitest";
import { distributeWithMatrix } from "./distributeWithMatrix";

const T0 = Date.parse("2026-12-23T07:00:00Z");
const H = 3600_000;
// Köln: Start und Kunden wenige Kilometer auseinander (Schätzung: Stadt, 30 km/h).
const p = (dLat: number) => ({ lat: 50.94 + dLat, lng: 6.96 });
const tech = (id: string, extra = {}) => ({ id, start: p(0), end: p(0), shiftStartMs: T0, shiftEndMs: T0 + 8 * H, breakS: 0, ...extra });
const stop = (id: string, dLat: number, extra = {}) => ({ id, position: p(dLat), serviceS: 1800, ...extra });
/** "Echte" Matrix: 1 min je 0,001° Breite. `slow` macht alles langsamer als geschätzt. */
const provider = (slow = 1) => ({
  matrix: vi.fn(async (points: readonly { lat: number }[]) => {
    const durationsS = points.map((a) => points.map((b) => Math.abs(a.lat - b.lat) * 60_000 * slow));
    return { durationsS, distancesM: durationsS };
  }),
});

describe("distributeWithMatrix", () => {
  it("verteilt geschätzt, dann je Techniker eine echte Matrix nur seiner Punkte", async () => {
    const real = provider();
    const r = await distributeWithMatrix(real)([tech("x"), tech("y")], [stop("a", 0.02), stop("b", 0.021), stop("c", -0.02), stop("d", -0.021)]);
    expect(r.unassigned).toEqual([]);
    expect(r.assignments.map((a) => [...a.order].sort().join()).sort()).toEqual(["a,b", "c,d"]);
    // Pro Techniker eine Anfrage mit Start, seinen 2 Stopps und Ende (Ende = Start zählt einmal beim Anbieter).
    expect(real.matrix).toHaveBeenCalledTimes(2);
    expect(real.matrix.mock.calls.every(([pts]) => pts.length === 4)).toBe(true);
    const a = r.assignments[0];
    expect(a?.schedule).toHaveLength(2);
    expect(a?.endArrivalAt).toBeGreaterThan(a?.endAt ?? Infinity);
    expect(a?.workMinutes).toBe(Math.round(((a?.endArrivalAt ?? 0) - T0) / 60_000));
  });

  it("echte Zeiten reißen den Termin: Stopp wird offen mit 'window', keine zweite Verteilung", async () => {
    // Geschätzt ca. 6 min hin, echt 20 min: Termin bis 07:10 klappt nur in der Schätzung.
    const s = stop("a", 0.02, { window: { fromMs: T0, toMs: T0 + 10 * 60_000 } });
    const r = await distributeWithMatrix(provider())([tech("x")], [s, stop("b", 0.001)]);
    expect(r.unassigned).toEqual([{ stopId: "a", reason: "window" }]);
    expect(r.assignments[0]?.order).toEqual(["b"]);
  });

  it("echte Zeiten sprengen die Schicht: der letzte Stopp fällt mit 'shift' heraus", async () => {
    // 4 × 1 h Arbeit, Schicht 4 h 30: geschätzt passt es, mit zehnfach langsamer Fahrt nicht mehr.
    const stops = [0.002, 0.003, 0.004, 0.005].map((d, i) => stop(`s${i}`, d, { serviceS: 3600 }));
    const r = await distributeWithMatrix(provider(10))([tech("x", { shiftEndMs: T0 + 4.5 * H })], stops);
    expect(r.unassigned.length).toBeGreaterThan(0);
    expect(r.unassigned.every((u) => u.reason === "shift")).toBe(true);
    expect(r.assignments[0]?.order.length).toBe(4 - r.unassigned.length);
  });

  it("Techniker ohne Stopps: keine Anfrage, leere Tour", async () => {
    const real = provider();
    const r = await distributeWithMatrix(real)([tech("x"), tech("y", { start: p(1), end: p(1) })], [stop("a", 0.001)]);
    expect(real.matrix).toHaveBeenCalledTimes(1);
    expect(r.assignments.find((a) => a.order.length === 0)).toMatchObject({ schedule: [], workMinutes: 0, endAt: T0 });
  });
});

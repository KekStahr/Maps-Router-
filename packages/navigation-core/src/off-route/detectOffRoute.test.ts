import type { GpsFix } from "@maps/domain";
import { describe, expect, it } from "vitest";
import type { ShapeSnap } from "../geometry/snapToShape";
import { INITIAL_OFF_ROUTE_STATE, detectOffRoute, type OffRouteState } from "./detectOffRoute";

const snap = (distanceFromLineM: number, segmentBearingDeg: number | null = 90): ShapeSnap => ({
  segmentIndex: 0, fraction: 0, point: { lat: 0, lng: 0 }, distanceFromLineM,
  distanceAlongM: 0, totalLengthM: 1000, segmentBearingDeg,
});
const fix = (extra: Partial<GpsFix> = {}): GpsFix => ({ lat: 0, lng: 0, timestamp: 0, ...extra });

function run(steps: Array<[GpsFix, ShapeSnap]>): OffRouteState {
  return steps.reduce((s, [f, sn]) => detectOffRoute(s, f, sn), INITIAL_OFF_ROUTE_STATE);
}

describe("detectOffRoute", () => {
  it("nah an der Linie: nie abseits", () => {
    expect(run([[fix(), snap(10)], [fix(), snap(10)], [fix(), snap(10)], [fix(), snap(10)]]).isOffRoute).toBe(false);
  });

  it("erst nach 3 weiten Positionen in Folge abseits", () => {
    const two = run([[fix(), snap(50)], [fix(), snap(50)]]);
    expect(two.isOffRoute).toBe(false);
    expect(detectOffRoute(two, fix(), snap(50)).isOffRoute).toBe(true);
  });

  it("ein Ausreißer (GPS-Sprung) zwischendurch setzt den Zähler zurück", () => {
    const s = run([[fix(), snap(80)], [fix(), snap(80)], [fix(), snap(5)], [fix(), snap(80)]]);
    expect(s.farFixes).toBe(1);
    expect(s.isOffRoute).toBe(false);
  });

  it("Schwelle wächst mit schlechter Genauigkeit (2 x 40 m = 80 m)", () => {
    const f = fix({ accuracyM: 40 });
    expect(run([[f, snap(70)], [f, snap(70)], [f, snap(70)]]).isOffRoute).toBe(false);
    expect(run([[f, snap(90)], [f, snap(90)], [f, snap(90)]]).isOffRoute).toBe(true);
  });

  it("sehr ungenaue Position (> 100 m) wird ignoriert", () => {
    const bad = fix({ accuracyM: 500 });
    expect(detectOffRoute(INITIAL_OFF_ROUTE_STATE, bad, snap(900))).toBe(INITIAL_OFF_ROUTE_STATE);
  });

  it("Fahrt entgegen der Route bei Tempo → abseits, auch nah an der Linie", () => {
    const f = fix({ headingDeg: 270, speedMps: 10 });
    expect(run([[f, snap(3)], [f, snap(3)], [f, snap(3)]]).isOffRoute).toBe(true);
  });

  it("Gegenrichtung im Stand zählt nicht", () => {
    const f = fix({ headingDeg: 270, speedMps: 0.5 });
    expect(run([[f, snap(3)], [f, snap(3)], [f, snap(3)]]).isOffRoute).toBe(false);
  });

  it("ohne Fahrtrichtung oder ohne Abschnittsrichtung keine Gegenrichtung", () => {
    const f = fix({ speedMps: 10 });
    expect(run([[f, snap(3)], [f, snap(3)], [f, snap(3)]]).isOffRoute).toBe(false);
    const g = fix({ headingDeg: 270, speedMps: 10 });
    expect(run([[g, snap(3, null)], [g, snap(3, null)], [g, snap(3, null)]]).isOffRoute).toBe(false);
  });

  it("zurück auf der Route hebt abseits wieder auf", () => {
    const off = run([[fix(), snap(50)], [fix(), snap(50)], [fix(), snap(50)]]);
    expect(detectOffRoute(off, fix(), snap(5)).isOffRoute).toBe(false);
  });
});

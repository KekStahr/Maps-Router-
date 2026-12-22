import { describe, expect, it } from "vitest";
import type { SpeedCamera } from "./nextCamera";
import { fromReport, inRadius, mergeCameras, needsReload, RELOAD_AFTER_MS } from "./nearby";

const here = { lat: 51, lng: 7 };
const north = (m: number) => ({ lat: 51 + m / 111_200, lng: 7 });
const cam = (id: string, m: number, kind: "fest" | "mobil" = "fest"): SpeedCamera => ({ id, kind, position: north(m), maxspeed: null, directionDeg: null });

describe("inRadius", () => {
  it("behält nur Blitzer bis 10 km", () => {
    expect(inRadius([cam("a", 9_000), cam("b", 11_000)], here).map((c) => c.id)).toEqual(["a"]);
  });
  it("kennt einen eigenen Radius", () => expect(inRadius([cam("a", 500)], here, 400)).toEqual([]));
});

describe("needsReload", () => {
  const last = { point: here, at: 1_000_000 };
  it("lädt zum ersten Mal", () => expect(needsReload(null, here, 0)).toBe(true));
  it("bleibt in Ruhe bei kurzer Strecke und Zeit", () => expect(needsReload(last, north(2_900), last.at + 60_000)).toBe(false));
  it("lädt nach mehr als 3 km", () => expect(needsReload(last, north(3_100), last.at + 60_000)).toBe(true));
  it("lädt nach 5 Minuten, auch im Stand", () => {
    expect(needsReload(last, here, last.at + RELOAD_AFTER_MS - 1)).toBe(false);
    expect(needsReload(last, here, last.at + RELOAD_AFTER_MS)).toBe(true);
  });
});

describe("Meldungen", () => {
  it("wird zum Blitzer ohne Limit und Richtung", () => {
    expect(fromReport({ id: "7", kind: "mobil", lat: 51, lng: 7, created_at: "x", own: false })).toEqual({
      id: "report-7",
      kind: "mobil",
      position: { lat: 51, lng: 7 },
      maxspeed: null,
      directionDeg: null,
    });
  });
  it("führt dieselbe Stelle nur einmal, die Meldung gewinnt", () => {
    const merged = mergeCameras([cam("file", 100), cam("other", 5_000)], [cam("report", 110, "mobil")]);
    expect(merged.map((c) => c.id)).toEqual(["report", "other"]);
  });
});

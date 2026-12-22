import { describe, expect, it } from "vitest";
import { nextCamera, type SpeedCamera } from "./nextCamera";

const here = { lat: 51, lng: 7 };
// Ungefähr 300 m nördlich bzw. südlich (1° Breite = 111,2 km).
const north = { lat: 51 + 300 / 111_200, lng: 7 };
const south = { lat: 51 - 300 / 111_200, lng: 7 };
const cam = (over: Partial<SpeedCamera> = {}): SpeedCamera => ({
  id: "1",
  position: north,
  maxspeed: "50",
  directionDeg: null,
  ...over,
});

describe("nextCamera", () => {
  it("findet einen Blitzer voraus", () => {
    const r = nextCamera(here, 0, [cam()]);
    expect(r?.camera.id).toBe("1");
    expect(r?.distanceM).toBeGreaterThan(290);
    expect(r?.distanceM).toBeLessThan(310);
  });
  it("ignoriert einen Blitzer hinter uns", () => {
    expect(nextCamera(here, 0, [cam({ position: south })])).toBeNull();
  });
  it("ignoriert einen Blitzer zu weit weg", () => {
    expect(nextCamera(here, 0, [cam({ position: { lat: 51.01, lng: 7 } })])).toBeNull();
  });
  it("ignoriert einen Blitzer seitlich außerhalb ±35°", () => {
    expect(nextCamera(here, 90, [cam()])).toBeNull();
    expect(nextCamera(here, 30, [cam()])).not.toBeNull();
  });
  it("ignoriert einen Blitzer, der in die Gegenrichtung zeigt", () => {
    expect(nextCamera(here, 0, [cam({ directionDeg: 180 })])).toBeNull();
  });
  it("nimmt einen Blitzer, dessen Richtung zur Fahrtrichtung passt (auch über 0°/360°)", () => {
    expect(nextCamera(here, 350, [cam({ directionDeg: 20 })])).not.toBeNull();
    expect(nextCamera(here, 0, [cam({ directionDeg: 60 })])).toBeNull();
  });
  it("nimmt bei mehreren den nächsten", () => {
    const near = cam({ id: "near", position: { lat: 51 + 100 / 111_200, lng: 7 } });
    expect(nextCamera(here, 0, [cam({ id: "far" }), near])?.camera.id).toBe("near");
  });
  it("warnt ohne bekannte Fahrtrichtung nicht", () => {
    expect(nextCamera(here, undefined, [cam()])).toBeNull();
  });
  it("liefert null ohne Blitzer", () => {
    expect(nextCamera(here, 0, [])).toBeNull();
  });
});

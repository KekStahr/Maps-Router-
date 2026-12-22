import { describe, expect, it } from "vitest";
import { nextCamera, warnDistanceM, type SpeedCamera } from "./nextCamera";

const here = { lat: 51, lng: 7 };
// Ungefähr 300 m nördlich bzw. südlich (1° Breite = 111,2 km).
const north = { lat: 51 + 300 / 111_200, lng: 7 };
const south = { lat: 51 - 300 / 111_200, lng: 7 };
const cam = (over: Partial<SpeedCamera> = {}): SpeedCamera => ({
  id: "1",
  kind: "fest",
  position: north,
  maxspeed: "100",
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

describe("warnDistanceM", () => {
  it("staffelt nach dem Limit des Blitzers", () => {
    expect(warnDistanceM("30")).toBe(200);
    expect(warnDistanceM("50")).toBe(200);
    expect(warnDistanceM("51")).toBe(300);
    expect(warnDistanceM("70")).toBe(300);
    expect(warnDistanceM("100")).toBe(400);
    expect(warnDistanceM("120")).toBe(500);
  });
  it("nimmt 300 m ohne verwertbare Angabe", () => {
    expect(warnDistanceM(null)).toBe(300);
    expect(warnDistanceM("none")).toBe(300);
    expect(warnDistanceM("30 mph")).toBe(300);
  });
});

describe("nextCamera nach Limit", () => {
  const at = (m: number) => ({ lat: 51 + m / 111_200, lng: 7 });
  it("innerorts warnt ein Blitzer bei 350 m noch nicht, bei 180 m schon", () => {
    expect(nextCamera(here, 0, [cam({ position: at(350), maxspeed: "50" })])).toBeNull();
    expect(nextCamera(here, 0, [cam({ position: at(180), maxspeed: "50" })])?.camera.id).toBe("1");
  });
  it("auf der Autobahn warnt er schon bei 450 m", () => {
    expect(nextCamera(here, 0, [cam({ position: at(450), maxspeed: "120" })])).not.toBeNull();
  });
  it("jeder Blitzer hat seine eigene Weite", () => {
    const slow = cam({ id: "slow", position: at(250), maxspeed: "30" });
    const fast = cam({ id: "fast", position: at(450), maxspeed: "130" });
    expect(nextCamera(here, 0, [slow])).toBeNull();
    expect(nextCamera(here, 0, [slow, fast])?.camera.id).toBe("fast");
  });
});

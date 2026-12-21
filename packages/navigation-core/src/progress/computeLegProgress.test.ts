import type { RouteLeg } from "@maps/domain";
import { describe, expect, it } from "vitest";
import { computeLegProgress } from "./computeLegProgress";

const shape = [
  { lat: 52, lng: 9 },
  { lat: 52, lng: 9.01 },
  { lat: 52.01, lng: 9.01 },
];
const leg: RouteLeg = {
  shape,
  maneuvers: [
    { kind: "start", shapeIndex: 0, instruction: "Start" },
    { kind: "links", shapeIndex: 1, instruction: "Links abbiegen" },
    { kind: "ziel", shapeIndex: 2, instruction: "Ziel" },
  ],
  speedLimits: [],
  distanceM: 1800,
  durationS: 200,
};
const fix = (lat: number, lng: number) => ({ lat, lng, timestamp: 0 });

describe("computeLegProgress", () => {
  it("leere Linie gibt null", () => {
    expect(computeLegProgress(fix(52, 9), { ...leg, shape: [] })).toBeNull();
  });

  it("am Start: nichts gefahren, nächstes Manöver ist links (start wird übersprungen)", () => {
    const p = computeLegProgress(fix(52, 9), leg)!;
    expect(p.traveledM).toBeCloseTo(0, 1);
    expect(p.remainingDurationS).toBeCloseTo(200, 1);
    expect(p.next?.maneuver.kind).toBe("links");
    expect(p.next?.index).toBe(1);
    expect(p.next?.distanceM).toBeGreaterThan(680);
  });

  it("nach der Kurve zeigt das nächste Manöver aufs Ziel", () => {
    const p = computeLegProgress(fix(52.005, 9.01), leg)!;
    expect(p.next?.maneuver.kind).toBe("ziel");
    expect(p.remainingM).toBeCloseTo(556, -1);
    expect(p.remainingDurationS).toBeCloseTo(200 * (p.remainingM / p.snap.totalLengthM), 3);
  });

  it("kurz hinter dem Manöver (GPS-Rauschen) bleibt es noch das nächste, Distanz 0", () => {
    const p = computeLegProgress(fix(52.00002, 9.01), leg)!;
    expect(p.next?.maneuver.kind).toBe("links");
    expect(p.next?.distanceM).toBeLessThan(5);
  });

  it("am Ziel: Rest 0, Restzeit 0", () => {
    const p = computeLegProgress(fix(52.01, 9.01), leg)!;
    expect(p.remainingM).toBeCloseTo(0, 3);
    expect(p.remainingDurationS).toBeCloseTo(0, 3);
    expect(p.next?.maneuver.kind).toBe("ziel");
  });

  it("nach dem letzten Manöver gibt es kein nächstes", () => {
    const noZiel = { ...leg, maneuvers: leg.maneuvers.slice(0, 2) };
    expect(computeLegProgress(fix(52.009, 9.01), noZiel)!.next).toBeNull();
  });

  it("Abschnitt aus einem Punkt: kein Rest, keine Division durch 0", () => {
    const single = { ...leg, shape: [shape[0]!], maneuvers: [] };
    const p = computeLegProgress(fix(52, 9), single)!;
    expect(p.remainingM).toBe(0);
    expect(p.remainingDurationS).toBe(0);
  });

  it("Manöver mit ungültigem shapeIndex wird ignoriert", () => {
    const bad = { ...leg, maneuvers: [{ kind: "links" as const, shapeIndex: 99, instruction: "x" }] };
    expect(computeLegProgress(fix(52, 9), bad)!.next).toBeNull();
  });
});

describe("computeLegProgress mit Hinweis", () => {
  const out = [0, 1, 2, 3, 4].map((i) => ({ lat: 52 + i * 0.001, lng: 9 }));
  const back: RouteLeg = {
    shape: [...out, ...out.slice(0, -1).reverse()],
    maneuvers: [{ kind: "ziel", shapeIndex: 8, instruction: "Ziel" }],
    speedLimits: [], distanceM: 889, durationS: 100,
  };
  it("auf dem Rückweg bleibt Rest klein und Ziel ist das nächste Manöver", () => {
    const withHint = computeLegProgress(fix(52.001, 9), back, 6)!;
    const without = computeLegProgress(fix(52.001, 9), back)!;
    expect(withHint.remainingM).toBeLessThan(150);
    expect(without.remainingM).toBeGreaterThan(withHint.remainingM + 500);
    expect(withHint.snap.segmentIndex).toBe(7);
  });
});

describe("computeLegProgress überspringt stille Manöver", () => {
  it("kreisverkehr-verlassen und start werden nicht als nächstes gemeldet", () => {
    const l: RouteLeg = { ...leg, maneuvers: [
      { kind: "start", shapeIndex: 0, instruction: "" },
      { kind: "kreisverkehr-verlassen", shapeIndex: 1, instruction: "" },
      { kind: "ziel", shapeIndex: 2, instruction: "" },
    ] };
    const p = computeLegProgress(fix(52, 9), l)!;
    expect(p.next?.maneuver.kind).toBe("ziel");
    expect(p.next?.index).toBe(2);
  });
});

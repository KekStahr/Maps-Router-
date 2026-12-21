import { describe, expect, it } from "vitest";
import { snapToShape } from "./snapToShape";

const shape = [
  { lat: 52, lng: 9 },
  { lat: 52, lng: 9.01 },
  { lat: 52.01, lng: 9.01 },
];

describe("snapToShape", () => {
  it("leere Linie gibt null", () => expect(snapToShape({ lat: 1, lng: 1 }, [])).toBeNull());

  it("einzelner Punkt: Abstand zum Punkt, Strecke 0", () => {
    const r = snapToShape({ lat: 52.001, lng: 9 }, [{ lat: 52, lng: 9 }]);
    expect(r?.distanceAlongM).toBe(0);
    expect(r?.distanceFromLineM).toBeGreaterThan(100);
    expect(r?.segmentBearingDeg).toBeNull();
  });

  it("rastet auf dem ersten Abschnitt ein", () => {
    const r = snapToShape({ lat: 52.0001, lng: 9.005 }, shape)!;
    expect(r.segmentIndex).toBe(0);
    expect(r.fraction).toBeCloseTo(0.5, 2);
    expect(r.distanceAlongM).toBeGreaterThan(335);
    expect(r.distanceAlongM).toBeLessThan(350);
    expect(r.segmentBearingDeg).toBeCloseTo(90, 0);
  });

  it("rastet auf dem zweiten Abschnitt ein und zählt den ersten mit", () => {
    const r = snapToShape({ lat: 52.005, lng: 9.0101 }, shape)!;
    expect(r.segmentIndex).toBe(1);
    expect(r.distanceAlongM).toBeGreaterThan(685);
    expect(r.segmentBearingDeg).toBeCloseTo(0, 0);
  });

  it("Position hinter dem Ende: Strecke = Gesamtlänge", () => {
    const r = snapToShape({ lat: 52.02, lng: 9.01 }, shape)!;
    expect(r.distanceAlongM).toBeCloseTo(r.totalLengthM, 3);
  });

  it("Linie mit doppelten Punkten gibt kein NaN", () => {
    const p = { lat: 52, lng: 9 };
    const r = snapToShape({ lat: 52.0001, lng: 9 }, [p, p, { lat: 52.001, lng: 9 }])!;
    expect(Number.isNaN(r.distanceAlongM)).toBe(false);
    expect(r.segmentIndex).toBe(1);
  });
});

describe("snapToShape mit Hinweis (hin und zurück auf derselben Straße)", () => {
  // A → B → A: 0..4 hin, 4..8 zurück, gleiche Punkte
  const out = [0, 1, 2, 3, 4].map((i) => ({ lat: 52 + i * 0.001, lng: 9 }));
  const outAndBack = [...out, ...out.slice(0, -1).reverse()];

  it("ohne Hinweis springt die Position auf die Hinfahrt zurück", () => {
    const r = snapToShape({ lat: 52.0015, lng: 9 }, outAndBack)!;
    expect(r.segmentIndex).toBe(1);
  });

  it("mit Hinweis auf der Rückfahrt bleibt sie auf der Rückfahrt", () => {
    const r = snapToShape({ lat: 52.0025, lng: 9 }, outAndBack, 5)!;
    expect(r.segmentIndex).toBe(5);
    expect(r.distanceAlongM).toBeGreaterThan(out.length * 100);
  });

  it("Fortschritt springt beim Rückweg nie rückwärts", () => {
    let hint: number | undefined;
    let last = -1;
    const lats = [52.0005, 52.002, 52.0035, 52.0035, 52.003, 52.002, 52.001, 52.0005];
    const path = [...lats.slice(0, 3), ...lats.slice(3)];
    // Hinfahrt bis Wendepunkt, dann zurück
    const drive = [52.0005, 52.0015, 52.0025, 52.0035, 52.004, 52.0035, 52.0025, 52.0015, 52.0005];
    for (const lat of drive) {
      const r = snapToShape({ lat, lng: 9 }, outAndBack, hint)!;
      expect(r.distanceAlongM).toBeGreaterThanOrEqual(last - 1);
      last = r.distanceAlongM;
      hint = r.segmentIndex;
    }
    expect(path.length).toBeGreaterThan(0);
    expect(last).toBeGreaterThan(out.length * 100 + 300);
  });

  it("weit weg vom Fenster (> 50 m): Rückfall auf globale Suche", () => {
    const line = Array.from({ length: 21 }, (_, i) => ({ lat: 52 + i * 0.001, lng: 9 }));
    const r = snapToShape({ lat: 52.0155, lng: 9 }, line, 0)!;
    expect(r.segmentIndex).toBe(15);
  });

  it("Hinweis außerhalb der Linie wird begrenzt", () => {
    expect(snapToShape({ lat: 52, lng: 9 }, outAndBack, 99)).not.toBeNull();
  });
});

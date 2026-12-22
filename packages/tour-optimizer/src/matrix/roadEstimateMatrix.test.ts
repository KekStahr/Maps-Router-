import { describe, expect, it } from "vitest";
import { roadEstimateMatrix } from "./roadEstimateMatrix";

describe("roadEstimateMatrix", () => {
  it("Luftlinie × 1,3 mit Tempo nach Strecke", () => {
    // Je 0,01° Breite ≈ 1112 m Luftlinie.
    const p = (dLat: number) => ({ lat: 50 + dLat, lng: 7 });
    const [row] = roadEstimateMatrix([p(0), p(0.02), p(0.1), p(0.5)]);
    const road = (dLat: number) => dLat * 111_195 * 1.3;
    expect(row?.[0]).toBe(0);
    expect(row?.[1]).toBeCloseTo(road(0.02) / (30 / 3.6), 0); // 2,9 km: Stadt
    expect(row?.[2]).toBeCloseTo(road(0.1) / (50 / 3.6), 0); // 14 km: Landstraße
    expect(row?.[3]).toBeCloseTo(road(0.5) / (80 / 3.6), 0); // 72 km: Autobahn
  });
});

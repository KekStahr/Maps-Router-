import { describe, expect, it, vi } from "vitest";
import { optimizeWithMatrix } from "./optimizeWithMatrix";

const p = (lat: number) => ({ lat, lng: 7 });
// Stopps auf einer Geraden: Start 0, a bei 3, b bei 1, c bei 2. Beste offene Tour: b, c, a.
const line = [0, 3, 1, 2];
const matrix = async (points: readonly { lat: number }[]) => {
  const durationsS = points.map((_, i) => points.map((_, j) => Math.abs((line[i] ?? 0) - (line[j] ?? 0))));
  return { durationsS, distancesM: durationsS };
};
const stops = [
  { id: "a", position: p(3) },
  { id: "b", position: p(1) },
  { id: "c", position: p(2) },
];

describe("optimizeWithMatrix", () => {
  it("fragt die Matrix mit Start und Stopps ab und gibt Stopp-Ids zurück", async () => {
    const spy = vi.fn(matrix);
    const order = await optimizeWithMatrix({ matrix: spy })(p(0), stops, {});
    expect(order).toEqual(["b", "c", "a"]);
    expect(spy.mock.calls[0]?.[0]).toHaveLength(4);
  });

  it("hält den festen Stopp vorn", async () => {
    const order = await optimizeWithMatrix({ matrix })(p(0), stops, { pinFirstStopId: "a" });
    expect(order[0]).toBe("a");
    expect(order).toHaveLength(3);
  });

  it("ohne Stopps keine Anfrage", async () => {
    const spy = vi.fn(matrix);
    expect(await optimizeWithMatrix({ matrix: spy })(p(0), [], {})).toEqual([]);
    expect(spy).not.toHaveBeenCalled();
  });
});

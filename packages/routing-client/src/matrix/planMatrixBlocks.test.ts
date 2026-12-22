import { describe, expect, it } from "vitest";
import { planMatrixBlocks } from "./planMatrixBlocks";

const full = (n: number) => Array.from({ length: n }, () => new Array<boolean>(n).fill(true));
const cells = (blocks: ReturnType<typeof planMatrixBlocks>) => blocks.flatMap((b) => b.sources.flatMap((s) => b.targets.map((t) => `${s},${t}`)));

describe("planMatrixBlocks", () => {
  it("bis 1000 Zellen eine Anfrage", () => {
    expect(planMatrixBlocks(full(31), 1000)).toHaveLength(1);
  });

  it("51 Punkte: Blöcke mit höchstens 1000 Zellen, jede Zelle genau einmal", () => {
    const blocks = planMatrixBlocks(full(51), 1000);
    expect(blocks.length).toBeGreaterThan(1);
    expect(blocks.every((b) => b.sources.length * b.targets.length <= 1000)).toBe(true);
    const all = cells(blocks);
    expect(new Set(all).size).toBe(51 * 51);
    expect(all).toHaveLength(51 * 51);
  });

  it("schmale Rechtecke werden nur in der langen Richtung geteilt", () => {
    const missing = [new Array<boolean>(1500).fill(true)];
    expect(planMatrixBlocks(missing, 1000).map((b) => [b.sources.length, b.targets.length])).toEqual([[1, 1000], [1, 500]]);
  });

  it("neuer Punkt zwischen bekannten: nur seine Zeile und seine Spalte", () => {
    // Punkt 3 ist neu, 0-2 sind schon bekannt.
    const missing = [0, 1, 2, 3].map((s) => [0, 1, 2, 3].map((t) => s === 3 || t === 3));
    expect(planMatrixBlocks(missing, 1000)).toEqual([
      { sources: [0, 1, 2], targets: [3] },
      { sources: [3], targets: [0, 1, 2, 3] },
    ]);
  });

  it("nichts fehlt: keine Anfrage", () => {
    expect(planMatrixBlocks([[false, false], [false, false]], 1000)).toEqual([]);
  });
});

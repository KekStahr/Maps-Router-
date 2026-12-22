import { describe, expect, it } from "vitest";
import { createMatrixCellCache } from "./createMatrixCellCache";

const cell = (timeS: number) => ({ timeS, distanceM: 0 });

describe("createMatrixCellCache", () => {
  it("Treffer bis zum Ablauf, danach weg", () => {
    let t = 0;
    const cache = createMatrixCellCache({ ttlMs: 1000, now: () => t });
    cache.set("a", cell(1));
    t = 999;
    expect(cache.get("a")).toEqual(cell(1));
    t = 1000;
    expect(cache.get("a")).toBeUndefined();
  });

  it("wirft die am längsten ungenutzte Zelle raus", () => {
    const cache = createMatrixCellCache({ maxCells: 2 });
    cache.set("a", cell(1));
    cache.set("b", cell(2));
    cache.get("a"); // a ist jetzt frischer als b
    cache.set("c", cell(3));
    expect(cache.get("b")).toBeUndefined();
    expect(cache.get("a")).toEqual(cell(1));
    expect(cache.get("c")).toEqual(cell(3));
  });
});

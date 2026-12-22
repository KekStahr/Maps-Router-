import { describe, expect, it } from "vitest";
import { isGpsLost } from "./gpsLost";

describe("isGpsLost", () => {
  it("ist ohne Position verloren", () => expect(isGpsLost(1000, undefined)).toBe(true));
  it("ist bei frischer Position nicht verloren", () => expect(isGpsLost(5000, 1000)).toBe(false));
  it("ist nach 10 Sekunden Stille verloren", () => expect(isGpsLost(12_000, 1000)).toBe(true));
});

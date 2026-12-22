import { describe, expect, it } from "vitest";
import { isWithin } from "./arrival";

describe("isWithin", () => {
  const stop = { lat: 50, lng: 8 };
  it("erkennt nah und fern (0,0004 Grad Breite = ca. 44 m)", () => {
    expect(isWithin({ lat: 50.0004, lng: 8 }, stop, 50)).toBe(true);
    expect(isWithin({ lat: 50.001, lng: 8 }, stop, 50)).toBe(false);
  });
});

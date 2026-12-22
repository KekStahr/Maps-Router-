import { describe, expect, it } from "vitest";
import { shouldSendPosition, type LastSent } from "./throttle";

const last: LastSent = { lat: 50, lng: 8, at: 100_000 };
const near = { lat: 50.0001, lng: 8 };
const far = { lat: 50.001, lng: 8 };

describe("shouldSendPosition", () => {
  it("sendet die allererste Position", () => {
    expect(shouldSendPosition(undefined, near, 0)).toBe(true);
  });
  it("sendet nie öfter als alle 5 Sekunden", () => {
    expect(shouldSendPosition(last, far, 104_000)).toBe(false);
  });
  it("wartet bei kleiner Bewegung", () => {
    expect(shouldSendPosition(last, near, 110_000)).toBe(false);
  });
  it("sendet nach 30 m", () => {
    expect(shouldSendPosition(last, far, 110_000)).toBe(true);
  });
  it("meldet sich nach einer Minute Stillstand", () => {
    expect(shouldSendPosition(last, near, 161_000)).toBe(true);
  });
});

import { describe, expect, it } from "vitest";
import { FOCUS_ENTER_M, FOCUS_EXIT_M, nextFocus } from "./arrivalFocus";

describe("nextFocus", () => {
  it("zoomt erst unter 150 m heran", () => {
    expect(nextFocus(false, 400)).toBe(false);
    expect(nextFocus(false, FOCUS_ENTER_M + 1)).toBe(false);
    expect(nextFocus(false, FOCUS_ENTER_M)).toBe(true);
    expect(nextFocus(false, 10)).toBe(true);
  });
  it("bleibt nah, bis er 190 m weg ist", () => {
    expect(nextFocus(true, 160)).toBe(true);
    expect(nextFocus(true, FOCUS_EXIT_M)).toBe(true);
    expect(nextFocus(true, FOCUS_EXIT_M + 1)).toBe(false);
  });
  it("behält den Zustand ohne Entfernung", () => {
    expect(nextFocus(true, undefined)).toBe(true);
    expect(nextFocus(false, NaN)).toBe(false);
  });
});

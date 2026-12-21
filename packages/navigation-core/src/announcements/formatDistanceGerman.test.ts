import { describe, expect, it } from "vitest";
import { formatDistanceGerman } from "./formatDistanceGerman";

describe("formatDistanceGerman", () => {
  it.each([
    [0, "50 Metern"],
    [20, "50 Metern"],
    [74, "50 Metern"],
    [80, "100 Metern"],
    [290, "300 Metern"],
    [310, "300 Metern"],
    [960, "950 Metern"],
    [980, "einem Kilometer"],
    [1000, "einem Kilometer"],
    [1200, "einem Kilometer"],
    [1300, "1,5 Kilometern"],
    [1500, "1,5 Kilometern"],
    [2000, "2 Kilometern"],
    [9800, "10 Kilometern"],
    [14_400, "14 Kilometern"],
  ])("%d m → %s", (m, text) => expect(formatDistanceGerman(m)).toBe(text));

  it("ungültige Werte geben keinen Müll aus", () => {
    expect(formatDistanceGerman(Number.NaN)).toBe("50 Metern");
    expect(formatDistanceGerman(-5)).toBe("50 Metern");
  });
});

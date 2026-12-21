import { describe, expect, it } from "vitest";
import { isSpeeding } from "./isSpeeding";

describe("isSpeeding", () => {
  it.each([
    [50, 50, "none"],
    [59, 50, "none"],
    [60, 50, "minor"],
    [69, 50, "minor"],
    [70, 50, "major"],
    [120, 50, "major"],
    [30, 50, "none"],
  ] as const)("%d bei Limit %d → %s", (cur, lim, level) => expect(isSpeeding(cur, lim)).toBe(level));

  it("ohne Limit nie zu schnell", () => {
    expect(isSpeeding(200, null)).toBe("none");
    expect(isSpeeding(200, undefined)).toBe("none");
  });
  it("NaN-Tempo ist none", () => expect(isSpeeding(Number.NaN, 50)).toBe("none"));
});

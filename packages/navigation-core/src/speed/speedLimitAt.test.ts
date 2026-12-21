import type { RouteLeg } from "@maps/domain";
import { describe, expect, it } from "vitest";
import { speedLimitAt } from "./speedLimitAt";

const leg = (speedLimits: RouteLeg["speedLimits"]): RouteLeg => ({
  shape: [], maneuvers: [], speedLimits, distanceM: 0, durationS: 0,
});

describe("speedLimitAt", () => {
  const l = leg([
    { fromIndex: 0, toIndex: 4, kmh: 50 },
    { fromIndex: 4, toIndex: 9, kmh: null },
    { fromIndex: 10, toIndex: 12, kmh: undefined },
  ]);
  it("Wert im Abschnitt", () => expect(speedLimitAt(l, 2)).toBe(50));
  it("an der Grenze gewinnt der neue Abschnitt", () => expect(speedLimitAt(l, 4)).toBeNull());
  it("keine Begrenzung ist null", () => expect(speedLimitAt(l, 7)).toBeNull());
  it("Abschnitt ohne Limit ist undefined", () => expect(speedLimitAt(l, 11)).toBeUndefined());
  it("Lücke und Index außerhalb sind undefined", () => {
    expect(speedLimitAt(l, 9.5)).toBeUndefined();
    expect(speedLimitAt(l, 99)).toBeUndefined();
    expect(speedLimitAt(l, -1)).toBeUndefined();
  });
  it("ohne Abschnitte undefined", () => expect(speedLimitAt(leg([]), 0)).toBeUndefined());
});

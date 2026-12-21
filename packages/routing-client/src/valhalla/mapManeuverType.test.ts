import { describe, expect, it } from "vitest";
import { mapManeuverType } from "./mapManeuverType";

describe("mapManeuverType", () => {
  it.each([
    [1, "start"],
    [4, "ziel"],
    [9, "leicht-rechts"],
    [10, "rechts"],
    [11, "scharf-rechts"],
    [12, "wenden"],
    [13, "wenden"],
    [14, "scharf-links"],
    [15, "links"],
    [16, "leicht-links"],
    [18, "auffahrt"],
    [20, "ausfahrt"],
    [23, "spur-halten-rechts"],
    [24, "spur-halten-links"],
    [25, "einfaedeln"],
    [26, "kreisverkehr"],
    [27, "kreisverkehr-verlassen"],
    [28, "faehre"],
    [29, "faehre"],
    [38, "einfaedeln"],
  ] as const)("Typ %i -> %s", (type, kind) => {
    expect(mapManeuverType(type)).toBe(kind);
  });

  it("unbekannte Typen werden geradeaus", () => {
    expect(mapManeuverType(30)).toBe("geradeaus");
    expect(mapManeuverType(999)).toBe("geradeaus");
  });
});

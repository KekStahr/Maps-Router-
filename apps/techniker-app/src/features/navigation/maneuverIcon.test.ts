import { describe, expect, it } from "vitest";
import { maneuverIcon } from "./maneuverIcon";

describe("maneuverIcon", () => {
  it("dreht Rechts- und Linksabbiegen in entgegengesetzte Richtung", () => {
    expect(maneuverIcon("rechts").rotation).toBe(90);
    expect(maneuverIcon("links").rotation).toBe(-90);
    expect(maneuverIcon("scharf-links").rotation).toBeLessThan(maneuverIcon("leicht-links").rotation);
  });
  it("hat eigene Zeichen für Wenden, Kreisverkehr, Ziel", () => {
    expect(maneuverIcon("wenden").glyph).toBe("uturn");
    expect(maneuverIcon("kreisverkehr").glyph).toBe("roundabout");
    expect(maneuverIcon("ziel").glyph).toBe("flag");
  });
});

import type { Maneuver, ManeuverKind } from "@maps/domain";
import { describe, expect, it } from "vitest";
import { buildManeuverPhrase } from "./buildManeuverPhrase";

const m = (kind: ManeuverKind, extra: Partial<Maneuver> = {}): Maneuver => ({
  kind, shapeIndex: 0, instruction: "", ...extra,
});

describe("buildManeuverPhrase", () => {
  it("Distanz-Ansage rechts", () => {
    expect(buildManeuverPhrase(m("rechts"), "distance", 300)).toBe("In 300 Metern rechts abbiegen");
  });
  it("Vorbereitung mit Kilometern", () => {
    expect(buildManeuverPhrase(m("links"), "prepare", 1500)).toBe("In 1,5 Kilometern links abbiegen");
  });
  it("Jetzt-Ansage", () => {
    expect(buildManeuverPhrase(m("rechts"), "now", 30)).toBe("Jetzt rechts abbiegen");
  });
  it("Kreisverkehr mit und ohne Ausfahrt", () => {
    expect(buildManeuverPhrase(m("kreisverkehr", { roundaboutExit: 2 }), "now", 0))
      .toBe("Jetzt im Kreisverkehr die 2. Ausfahrt nehmen");
    expect(buildManeuverPhrase(m("kreisverkehr"), "distance", 200))
      .toBe("In 200 Metern in den Kreisverkehr einfahren");
  });
  it("Ziel", () => {
    expect(buildManeuverPhrase(m("ziel"), "distance", 300)).toBe("In 300 Metern haben Sie Ihr Ziel erreicht");
    expect(buildManeuverPhrase(m("ziel"), "now", 10)).toBe("Sie haben Ihr Ziel erreicht");
  });
  it("neue Arten", () => {
    expect(buildManeuverPhrase(m("spur-halten-rechts"), "now", 0)).toBe("Jetzt rechts halten");
    expect(buildManeuverPhrase(m("spur-halten-links"), "distance", 400)).toBe("In 400 Metern links halten");
    expect(buildManeuverPhrase(m("einfaedeln"), "now", 0)).toBe("Jetzt einfädeln");
    expect(buildManeuverPhrase(m("faehre"), "distance", 300)).toBe("In 300 Metern die Fähre nehmen");
  });
  it("jede Manöverart ergibt einen nicht-leeren Text", () => {
    const kinds: ManeuverKind[] = ["start", "geradeaus", "leicht-rechts", "rechts", "scharf-rechts",
      "leicht-links", "links", "scharf-links", "wenden", "kreisverkehr", "auffahrt", "ausfahrt", "ziel",
      "kreisverkehr-verlassen", "spur-halten-rechts", "spur-halten-links", "einfaedeln", "faehre"];
    for (const k of kinds) expect(buildManeuverPhrase(m(k), "now", 0).length).toBeGreaterThan(5);
  });
});

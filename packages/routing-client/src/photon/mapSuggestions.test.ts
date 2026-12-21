import { describe, expect, it } from "vitest";
import fixture from "./fixtures/search.json";
import { mapSuggestions } from "./mapSuggestions";
import type { PhotonResponse } from "./photonTypes";

describe("mapSuggestions (Fixture search.json)", () => {
  const suggestions = mapSuggestions(fixture as PhotonResponse);

  it("macht aus jedem Treffer einen Vorschlag mit deutschem Label", () => {
    expect(suggestions.map((s) => s.label)).toEqual([
      "Marktstraße 12, 30159 Hannover",
      "Marktstraße, 30159 Hannover",
      "Elektro Müller, Marktplatz 3, 30161 Hannover",
    ]);
  });

  it("dreht [lng, lat] zu {lat, lng}", () => {
    expect(suggestions[0]?.position).toEqual({ lat: 52.3745, lng: 9.7365 });
  });

  it("ignoriert Treffer ohne Punkt-Geometrie", () => {
    const result = mapSuggestions({
      features: [{ geometry: { type: "Polygon", coordinates: [] }, properties: { name: "x" } }],
    });
    expect(result).toEqual([]);
  });
});

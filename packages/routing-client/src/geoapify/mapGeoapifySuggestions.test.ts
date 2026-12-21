import { describe, expect, it } from "vitest";
import fixture from "./fixtures/autocomplete.json";
import { mapGeoapifySuggestions } from "./mapGeoapifySuggestions";

describe("mapGeoapifySuggestions (Fixture autocomplete.json)", () => {
  const suggestions = mapGeoapifySuggestions(fixture);

  it("baut deutsche Labels", () => {
    expect(suggestions.map((s) => s.label)).toEqual([
      "Friedrich-Ebert-Ufer 12, 51145 Köln",
      "Hauptstraße, 51143 Köln",
      "Elektro Schmitz, Frankfurter Straße 7, 51149 Köln",
    ]);
  });

  it("übernimmt lat/lon als {lat, lng}", () => {
    expect(suggestions[0]?.position).toEqual({ lat: 50.8847, lng: 7.0585 });
  });
});

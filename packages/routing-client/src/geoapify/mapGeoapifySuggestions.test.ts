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

describe("mapGeoapifySuggestions: ungültige Anbieterdaten", () => {
  const map = (results: unknown[]) => mapGeoapifySuggestions({ results } as never);

  it("wirft Treffer ohne gültige Position weg", () => {
    const bad = [{ lat: "50", lon: 7 }, { lat: null, lon: 7 }, { lat: 91, lon: 7 }, { lat: 50, lon: 181 }, { lat: NaN, lon: 7 }, { lat: 50, lon: Infinity }];
    expect(map(bad.map((p) => ({ ...p, formatted: "Ort" })))).toEqual([]);
  });

  it("kürzt und trimmt das Label, lässt leere weg", () => {
    const [long] = map([{ lat: 50, lon: 7, formatted: `  ${"x".repeat(5000)}  ` }]);
    expect(long?.label).toHaveLength(300);
    expect(map([{ lat: 50, lon: 7, formatted: "   " }, { lat: 50, lon: 7 }, { lat: 50, lon: 7, formatted: 5 }])).toEqual([]);
  });

  it("übersteht eine Antwort ohne results", () => {
    expect(mapGeoapifySuggestions({} as never)).toEqual([]);
  });
});

import { describe, expect, it } from "vitest";
import { germanLabels, reduceStyleForNavigation } from "./reduceStyle";

const style = {
  version: 8,
  layers: [
    { id: "background", type: "background" },
    { id: "road", type: "line", "source-layer": "transportation" },
    { id: "building", type: "fill", "source-layer": "building" },
    { id: "road-name", type: "symbol", "source-layer": "transportation_name", layout: { "text-field": "{name}" } },
    { id: "road-shield", type: "symbol", "source-layer": "transportation_name", layout: { "icon-image": "shield" } },
    { id: "poi", type: "symbol", "source-layer": "poi", layout: { "icon-image": "shop" } },
    { id: "city", type: "symbol", "source-layer": "place", layout: { "text-field": "{name}" } },
  ],
} as const;

describe("reduceStyleForNavigation", () => {
  it("behält Flächen und Linien und nur den Straßennamen als Beschriftung", () => {
    const ids = reduceStyleForNavigation(style).layers.map((l) => l.id);
    expect(ids).toEqual(["background", "road", "building", "road-name"]);
  });
  it("verändert den übrigen Stil nicht", () => {
    expect(reduceStyleForNavigation(style).version).toBe(8);
  });
});

describe("germanLabels", () => {
  it("setzt name:de vor name, lässt Schilder und Nummern in Ruhe", () => {
    const out = germanLabels(style);
    const byId = Object.fromEntries(out.layers.map((l) => [l.id, (l as { layout?: Record<string, unknown> }).layout?.["text-field"]]));
    expect(byId["road-name"]).toEqual(["coalesce", ["get", "name:de"], ["get", "name"]]);
    expect(byId["road-shield"]).toBeUndefined();
    expect(byId["road"]).toBeUndefined();
  });
});

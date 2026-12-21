import { describe, expect, it } from "vitest";
import { buildRouteRequest } from "./buildRouteRequest";

describe("buildRouteRequest", () => {
  it("setzt Start zuerst, dann die Stopps in Reihenfolge, mit lon statt lng", () => {
    const body = buildRouteRequest({ lat: 1, lng: 2 }, [{ lat: 3, lng: 4 }, { lat: 5, lng: 6 }]);
    expect(body.locations).toEqual([
      { lat: 1, lon: 2, type: "break" },
      { lat: 3, lon: 4, type: "break" },
      { lat: 5, lon: 6, type: "break" },
    ]);
    expect(body).toMatchObject({ costing: "auto", language: "de-DE", directions_type: "instructions" });
  });
});

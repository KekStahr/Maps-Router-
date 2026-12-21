import { describe, expect, it } from "vitest";
import fixture from "./fixtures/response.json";
import { mapOptimizeResponse } from "./mapOptimizeResponse";
import type { StopToOrder, VroomResponse } from "./vroomTypes";

const stops: StopToOrder[] = ["a", "b", "c"].map((id) => ({ id, position: { lat: 0, lng: 0 } }));

describe("mapOptimizeResponse (Fixture response.json)", () => {
  it("gibt die Stopp-Ids in VROOM-Reihenfolge zurück", () => {
    expect(mapOptimizeResponse(fixture as VroomResponse, stops)).toEqual(["c", "a", "b"]);
  });

  it("wirft, wenn Stopps nicht eingeplant wurden", () => {
    const bad: VroomResponse = { code: 0, unassigned: [{ id: 1 }], routes: [] };
    expect(() => mapOptimizeResponse(bad, stops)).toThrow(/b/);
  });

  it("wirft bei unbekannter Job-Id", () => {
    const bad: VroomResponse = { code: 0, routes: [{ vehicle: 1, steps: [{ type: "job", id: 9 }] }] };
    expect(() => mapOptimizeResponse(bad, stops)).toThrow(/9/);
  });

  it("liefert leere Liste ohne Route", () => {
    expect(mapOptimizeResponse({ code: 0, routes: [] }, [])).toEqual([]);
  });
});

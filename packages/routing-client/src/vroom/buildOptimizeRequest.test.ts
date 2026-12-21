import { describe, expect, it } from "vitest";
import { buildOptimizeRequest } from "./buildOptimizeRequest";

describe("buildOptimizeRequest", () => {
  const body = buildOptimizeRequest({ lat: 52, lng: 9 }, [
    { id: "a", position: { lat: 53, lng: 10 } },
    { id: "b", position: { lat: 54, lng: 11 } },
  ]);

  it("hat genau ein Fahrzeug mit start [lng, lat] und ohne end", () => {
    expect(body.vehicles).toHaveLength(1);
    expect(body.vehicles[0]?.start).toEqual([9, 52]);
    expect(body.vehicles[0]).not.toHaveProperty("end");
  });

  it("nummeriert Jobs nach Index und vertauscht lng/lat richtig", () => {
    expect(body.jobs).toEqual([
      { id: 0, location: [10, 53] },
      { id: 1, location: [11, 54] },
    ]);
  });
});

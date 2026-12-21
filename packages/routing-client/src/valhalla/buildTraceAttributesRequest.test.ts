import { describe, expect, it } from "vitest";
import { buildTraceAttributesRequest } from "./buildTraceAttributesRequest";

describe("buildTraceAttributesRequest", () => {
  it("schickt die Form mit lon, edge_walk und Filter auf Tempolimit + Indizes", () => {
    const body = buildTraceAttributesRequest({
      shape: [{ lat: 1, lng: 2 }, { lat: 3, lng: 4 }],
      maneuvers: [],
      speedLimits: [],
      distanceM: 0,
      durationS: 0,
    });
    expect(body.shape).toEqual([{ lat: 1, lon: 2 }, { lat: 3, lon: 4 }]);
    expect(body.shape_match).toBe("edge_walk");
    expect(body.filters.attributes).toContain("edge.speed_limit");
  });
});

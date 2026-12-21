import { describe, expect, it } from "vitest";
import { fakeFetchReturning } from "../http/fakeFetchReturning";
import { fetchSpeedLimits } from "./fetchSpeedLimits";
import fixture from "./fixtures/trace-attributes.json";

describe("fetchSpeedLimits", () => {
  it("schickt POST /trace_attributes und liefert Spannen", async () => {
    const fake = fakeFetchReturning(fixture);
    const spans = await fetchSpeedLimits(
      { baseUrl: "https://valhalla.test", fetch: fake.fetch },
      { shape: [{ lat: 1, lng: 2 }], maneuvers: [], speedLimits: [], distanceM: 0, durationS: 0 },
    );
    expect(fake.calls[0]?.url).toBe("https://valhalla.test/trace_attributes");
    expect(spans).toHaveLength(4);
  });
});

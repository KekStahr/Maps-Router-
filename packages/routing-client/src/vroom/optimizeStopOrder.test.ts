import { describe, expect, it } from "vitest";
import { fakeFetchReturning } from "../http/fakeFetchReturning";
import fixture from "./fixtures/response.json";
import { optimizeStopOrder } from "./optimizeStopOrder";

const stops = ["a", "b", "c"].map((id, i) => ({ id, position: { lat: 52 + i, lng: 9 + i } }));
const start = { lat: 50, lng: 8 };

describe("optimizeStopOrder", () => {
  it("schickt POST / und liefert die Reihenfolge", async () => {
    const fake = fakeFetchReturning(fixture);
    const order = await optimizeStopOrder({ baseUrl: "https://vroom.test", fetch: fake.fetch }, start, stops);
    expect(fake.calls[0]?.url).toBe("https://vroom.test/");
    expect(order).toEqual(["c", "a", "b"]);
  });

  it("hält den angepinnten Stopp vorn und startet VROOM an dessen Position", async () => {
    // Antwort für die zwei übrigen Stopps (a, c): Job 1 (c) vor Job 0 (a)
    const fake = fakeFetchReturning({
      code: 0,
      routes: [{ vehicle: 1, steps: [{ type: "job", id: 1 }, { type: "job", id: 0 }] }],
    });
    const order = await optimizeStopOrder(
      { baseUrl: "https://vroom.test", fetch: fake.fetch },
      start,
      stops,
      { pinFirstStopId: "b" },
    );
    expect(order).toEqual(["b", "c", "a"]);
    const sent = JSON.parse(String(fake.calls[0]?.init?.body));
    expect(sent.vehicles[0].start).toEqual([10, 53]); // Position von "b"
    expect(sent.jobs).toHaveLength(2);
  });

  it("fragt VROOM nicht, wenn nur der angepinnte Stopp übrig ist", async () => {
    const fake = fakeFetchReturning({});
    const order = await optimizeStopOrder(
      { baseUrl: "https://vroom.test", fetch: fake.fetch },
      start,
      [stops[0]!],
      { pinFirstStopId: "a" },
    );
    expect(order).toEqual(["a"]);
    expect(fake.calls).toHaveLength(0);
  });
});

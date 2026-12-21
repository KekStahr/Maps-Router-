import { describe, expect, it } from "vitest";
import { fakeFetchReturning } from "../http/fakeFetchReturning";
import { fetchRoute } from "./fetchRoute";
import fixture from "./fixtures/route.json";

describe("fetchRoute", () => {
  it("schickt POST /route und liefert die gemappte Route", async () => {
    const fake = fakeFetchReturning(fixture);
    const route = await fetchRoute(
      { baseUrl: "https://valhalla.test", fetch: fake.fetch },
      { lat: 52.3759, lng: 9.7321 },
      [{ lat: 52.3781, lng: 9.734 }, { lat: 52.3802, lng: 9.736 }],
    );
    expect(fake.calls[0]?.url).toBe("https://valhalla.test/route");
    expect(fake.calls[0]?.init?.method).toBe("POST");
    expect(route.legs).toHaveLength(2);
  });
});

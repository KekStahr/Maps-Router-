import { describe, expect, it } from "vitest";
import { fakeFetchReturning } from "../http/fakeFetchReturning";
import { createGeoapifyRouteProvider } from "./createGeoapifyRouteProvider";
import fixture from "./fixtures/routing.json";

describe("createGeoapifyRouteProvider", () => {
  it("ruft GET /v1/routing auf und liefert die Route", async () => {
    const fake = fakeFetchReturning(fixture);
    const provider = createGeoapifyRouteProvider({ apiKey: "K", fetch: fake.fetch });
    const route = await provider.route({ lat: 52.3759, lng: 9.7321 }, [{ lat: 52.3781, lng: 9.734 }, { lat: 52.3802, lng: 9.736 }]);
    expect(fake.calls[0]?.url.startsWith("https://api.geoapify.com/v1/routing?")).toBe(true);
    expect(fake.calls[0]?.init?.method).toBe("GET");
    expect(route.legs).toHaveLength(2);
  });

  it("ohne Stopps: leere Route, keine Anfrage", async () => {
    const fake = fakeFetchReturning(fixture);
    const route = await createGeoapifyRouteProvider({ apiKey: "K", fetch: fake.fetch }).route({ lat: 0, lng: 0 }, []);
    expect(route.legs).toEqual([]);
    expect(fake.calls).toHaveLength(0);
  });
});

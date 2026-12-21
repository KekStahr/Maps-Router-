import { describe, expect, it } from "vitest";
import { createValhallaRouteProvider } from "./createValhallaRouteProvider";
import routeFixture from "./fixtures/route.json";
import limitsFixture from "./fixtures/trace-attributes.json";

describe("createValhallaRouteProvider", () => {
  it("holt die Route und danach Tempolimits pro Teilstück", async () => {
    const urls: string[] = [];
    const fakeFetch = (async (url: string) => {
      urls.push(url);
      const body = url.endsWith("/route") ? routeFixture : limitsFixture;
      return new Response(JSON.stringify(body));
    }) as unknown as typeof fetch;
    const provider = createValhallaRouteProvider({ baseUrl: "https://v.test", fetch: fakeFetch });
    const route = await provider.route({ lat: 52.3759, lng: 9.7321 }, [{ lat: 52.3781, lng: 9.734 }, { lat: 52.3802, lng: 9.736 }]);
    expect(urls.filter((u) => u.endsWith("/trace_attributes"))).toHaveLength(2);
    expect(route.legs).toHaveLength(2);
    expect(route.legs[0]?.speedLimits[0]).toEqual({ fromIndex: 0, toIndex: 2, kmh: 30 });
  });

  it("ohne Stopps: leere Route, keine Anfrage", async () => {
    let called = false;
    const fakeFetch = (async () => { called = true; return new Response("{}"); }) as unknown as typeof fetch;
    const route = await createValhallaRouteProvider({ baseUrl: "https://v.test", fetch: fakeFetch }).route({ lat: 0, lng: 0 }, []);
    expect(route.legs).toEqual([]);
    expect(called).toBe(false);
  });
});

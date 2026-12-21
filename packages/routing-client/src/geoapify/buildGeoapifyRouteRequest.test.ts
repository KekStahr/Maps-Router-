import { describe, expect, it } from "vitest";
import { buildGeoapifyRouteRequest } from "./buildGeoapifyRouteRequest";

describe("buildGeoapifyRouteRequest", () => {
  it("setzt Waypoints als lonlat in Reihenfolge und die festen Parameter", () => {
    const url = new URL("https://x" + buildGeoapifyRouteRequest({ lat: 1, lng: 2 }, [{ lat: 3, lng: 4 }], "KEY"));
    expect(url.pathname).toBe("/v1/routing");
    expect(Object.fromEntries(url.searchParams)).toEqual({
      waypoints: "lonlat:2,1|lonlat:4,3",
      mode: "drive",
      lang: "de",
      details: "instruction_details,route_details,polyline6",
      format: "json",
      apiKey: "KEY",
    });
  });
});

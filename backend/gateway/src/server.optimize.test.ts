import { RoutingHttpError } from "@maps/routing-client";
import { describe, expect, it, vi } from "vitest";
import { fakeServices, setup, start } from "./testApp";

describe("Gateway Optimierung und Adressen", () => {
  it("POST /optimize reicht den festen Stopp weiter und liefert { order }", async () => {
    const optimize = vi.fn(async () => ["b", "a"]);
    const { post } = await setup(fakeServices({ optimize }));
    const stops = [{ id: "a", position: start }, { id: "b", position: start }];
    const res = await post("/optimize", { start, stops, pinFirstStopId: "b" });
    expect(await res.json()).toEqual({ order: ["b", "a"] });
    expect(optimize).toHaveBeenCalledWith(start, stops, { pinFirstStopId: "b" });
  });

  it("GET /addresses reicht Text und Position weiter", async () => {
    const suggest = vi.fn(async () => []);
    const { call } = await setup(fakeServices({ addressSearch: { suggest } }));
    const res = await call("/addresses?q=Köln&lat=50.9&lng=7");
    expect(res.status).toBe(200);
    expect(suggest).toHaveBeenCalledWith("Köln", { lat: 50.9, lng: 7 });
    await call("/addresses?q=Bonn&lat=&lng=");
    expect(suggest).toHaveBeenLastCalledWith("Bonn", undefined);
    expect((await call("/addresses")).status).toBe(400);
  });

  it("verrät Upstream-Antworten nie (502, deutsche Meldung)", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const boom = async (): Promise<never> => {
      throw new RoutingHttpError(503, "https://api.geoapify.com/x?apiKey=GEHEIM", "interner Fehler");
    };
    const { post } = await setup(fakeServices({ routes: { route: boom } }));
    const res = await post("/route", { start, stops: [start] });
    expect(res.status).toBe(502);
    const text = await res.text();
    expect(text).not.toContain("GEHEIM");
    expect(text).not.toContain("interner Fehler");
  });

  it("begrenzt Anfragen pro Benutzer mit 429", async () => {
    const { call } = await setup(fakeServices(), 2);
    await call("/addresses?q=a");
    await call("/addresses?q=a");
    const res = await call("/addresses?q=a");
    expect(res.status).toBe(429);
    expect(res.headers.get("Retry-After")).not.toBeNull();
  });
});

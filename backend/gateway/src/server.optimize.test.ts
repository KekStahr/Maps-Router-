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

  it("GET /addresses nimmt near=lat,lng als Position und lehnt Ungültiges ab", async () => {
    const suggest = vi.fn(async () => []);
    const { call } = await setup(fakeServices({ addressSearch: { suggest } }));
    expect((await call("/addresses?q=Kaiserstra%C3%9Fe%2040&near=50.9,7.1")).status).toBe(200);
    expect(suggest).toHaveBeenLastCalledWith("Kaiserstraße 40", { lat: 50.9, lng: 7.1 });
    await call("/addresses?q=a&near=");
    expect(suggest).toHaveBeenLastCalledWith("a", undefined);
    expect((await call("/addresses?q=a&near=50.9")).status).toBe(400);
    expect((await call("/addresses?q=a&near=abc,def")).status).toBe(400);
    expect((await call("/addresses?q=a&near=95,7")).status).toBe(400);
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

describe("Gateway Härtung", () => {
  it("/optimize: höchstens 10 pro Minute und Benutzer, andere Routen bleiben frei", async () => {
    const { post, call } = await setup(fakeServices());
    const body = { start, stops: [{ id: "a", position: start }] };
    for (let i = 0; i < 10; i++) expect((await post("/optimize", body)).status).toBe(200);
    const res = await post("/optimize", body);
    expect(res.status).toBe(429);
    expect(res.headers.get("Retry-After")).not.toBeNull();
    expect((await call("/addresses?q=a")).status).toBe(200);
  });

  it("/optimize: nur eine Berechnung gleichzeitig pro Benutzer", async () => {
    let release: () => void = () => {};
    const optimize = vi.fn(() => new Promise<string[]>((resolve) => (release = () => resolve(["a"]))));
    const { post } = await setup(fakeServices({ optimize }));
    const body = { start, stops: [{ id: "a", position: start }] };
    const first = post("/optimize", body);
    await vi.waitFor(() => expect(optimize).toHaveBeenCalled());
    const second = await post("/optimize", body);
    expect(second.status).toBe(429);
    expect(await second.json()).toEqual({ error: "Bitte warten, die letzte Berechnung läuft noch." });
    release();
    expect((await first).status).toBe(200);
    optimize.mockImplementation(async () => ["a"]);
    expect((await post("/optimize", body)).status).toBe(200);
  });

  it("setzt no-store und nosniff, auch bei Fehlern", async () => {
    const { call, app } = await setup();
    for (const res of [await call("/addresses?q=a"), await call("/addresses"), await app.request("/health"), await app.request("/addresses?q=a")]) {
      expect(res.headers.get("Cache-Control")).toBe("no-store");
      expect(res.headers.get("X-Content-Type-Options")).toBe("nosniff");
    }
  });
});

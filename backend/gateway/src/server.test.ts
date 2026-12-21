import type { Route } from "@maps/domain";
import { RoutingHttpError } from "@maps/routing-client";
import { describe, expect, it, vi } from "vitest";
import { fakeServices, setup, start } from "./testApp";

describe("Gateway", () => {
  it("GET /health geht ohne Anmeldung", async () => {
    const { app } = await setup();
    const res = await app.request("/health");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: "ok" });
  });

  it.each([
    ["POST", "/route"],
    ["POST", "/optimize"],
    ["GET", "/addresses?q=a"],
    ["GET", "/unbekannt"],
  ])("%s %s ohne Token: 401", async (method, path) => {
    const { app } = await setup();
    const res = await app.request(path, { method });
    expect(res.status).toBe(401);
    expect(await res.json()).toHaveProperty("error");
  });

  it("POST /route liefert die Route des Anbieters", async () => {
    const { post } = await setup();
    const res = await post("/route", { start, stops: [start, start] });
    expect(res.status).toBe(200);
    const route = (await res.json()) as Route;
    expect(route.legs.map((l) => l.distanceM)).toEqual([100, 200]);
  });

  it("POST /route lehnt kaputte Eingabe mit 400 ab", async () => {
    const { post, call } = await setup();
    expect((await post("/route", { start, stops: [] })).status).toBe(400);
    const bad = await call("/route", { method: "POST", body: "{kaputt" });
    expect(bad.status).toBe(400);
    expect(await bad.json()).toEqual({ error: "Die Anfrage enthält kein gültiges JSON." });
  });

  it("lehnt zu große Bodies mit 413 ab", async () => {
    const { call } = await setup();
    const res = await call("/route", { method: "POST", body: JSON.stringify({ pad: "x".repeat(300_000) }) });
    expect(res.status).toBe(413);
  });

});

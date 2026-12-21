import { Hono } from "hono";
import { RoutingHttpError } from "@maps/routing-client";
import { describe, expect, it, vi } from "vitest";
import { ApiError } from "./apiError";
import { handleError, handleNotFound } from "./handleError";

function appThrowing(error: unknown) {
  const app = new Hono();
  app.get("/x", () => {
    throw error;
  });
  app.onError(handleError);
  app.notFound(handleNotFound);
  return app;
}

describe("handleError", () => {
  it("gibt ApiError mit Status und deutscher Meldung weiter", async () => {
    const res = await appThrowing(new ApiError(429, "Zu viele Anfragen.", 7)).request("/x");
    expect(res.status).toBe(429);
    expect(res.headers.get("Retry-After")).toBe("7");
    expect(await res.json()).toEqual({ error: "Zu viele Anfragen." });
  });

  it("verrät den Antworttext des Upstreams nie", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const upstream = new RoutingHttpError(500, "http://valhalla:8002/route", "GEHEIM key=abc");
    const res = await appThrowing(upstream).request("/x");
    expect(res.status).toBe(502);
    const text = await res.text();
    expect(text).not.toContain("GEHEIM");
    expect(text).not.toContain("valhalla");
  });

  it("macht aus Upstream-4xx ein 422", async () => {
    const res = await appThrowing(new RoutingHttpError(400, "u", "no route")).request("/x");
    expect(res.status).toBe(422);
  });

  it("antwortet bei Zeitüberschreitung mit 504", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const timeout = Object.assign(new Error("t"), { name: "TimeoutError" });
    expect((await appThrowing(timeout).request("/x")).status).toBe(504);
  });

  it("antwortet bei unbekanntem Pfad mit 404 auf Deutsch", async () => {
    const res = await appThrowing(new Error("x")).request("/gibtsnicht");
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "Diese Adresse gibt es nicht." });
  });
});

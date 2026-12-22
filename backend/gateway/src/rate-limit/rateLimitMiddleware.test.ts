import { Hono } from "hono";
import { describe, expect, it } from "vitest";
import type { AuthVariables } from "../auth/authMiddleware";
import { handleError } from "../errors/handleError";
import { createRateLimiter } from "./createRateLimiter";
import { rateLimitMiddleware } from "./rateLimitMiddleware";

describe("rateLimitMiddleware", () => {
  it("zählt alle Benutzer einer Firma zusammen, andere Firmen getrennt", async () => {
    const app = new Hono<{ Variables: AuthVariables }>();
    app.use("*", async (c, next) => {
      c.set("user", { id: c.req.query("u")!, companyId: c.req.query("f")! });
      await next();
    });
    app.use("*", rateLimitMiddleware(createRateLimiter({ limit: 1, windowMs: 60_000 }), "companyId"));
    app.get("/x", (c) => c.json({ ok: true }));
    app.onError(handleError);

    expect((await app.request("/x?f=1&u=a")).status).toBe(200);
    expect((await app.request("/x?f=1&u=b")).status).toBe(429);
    expect((await app.request("/x?f=2&u=c")).status).toBe(200);
  });

  it("antwortet 429 mit Retry-After und deutscher Meldung", async () => {
    const app = new Hono<{ Variables: AuthVariables }>();
    app.use("*", async (c, next) => {
      c.set("user", { id: "u1", companyId: "f1" });
      await next();
    });
    app.use("*", rateLimitMiddleware(createRateLimiter({ limit: 1, windowMs: 60_000 }), "id"));
    app.get("/x", (c) => c.json({ ok: true }));
    app.onError(handleError);

    expect((await app.request("/x")).status).toBe(200);
    const res = await app.request("/x");
    expect(res.status).toBe(429);
    expect(Number(res.headers.get("Retry-After"))).toBeGreaterThan(0);
    expect(await res.json()).toEqual({ error: "Zu viele Anfragen. Bitte kurz warten." });
  });
});

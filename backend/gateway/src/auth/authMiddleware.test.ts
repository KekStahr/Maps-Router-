import { Hono } from "hono";
import { describe, expect, it } from "vitest";
import { handleError } from "../errors/handleError";
import { authMiddleware, type AuthVariables } from "./authMiddleware";

function appWith(verify: (token: string) => Promise<{ id: string; companyId?: string }>) {
  const app = new Hono<{ Variables: AuthVariables }>();
  app.use("*", authMiddleware(verify));
  app.get("/me", (c) => c.json({ id: c.get("user").id }));
  app.onError(handleError);
  return app;
}

describe("authMiddleware", () => {
  it("lässt gültiges Token durch und setzt den Benutzer", async () => {
    const app = appWith(async (token) => ({ id: `u-${token}`, companyId: "f" }));
    const res = await app.request("/me", { headers: { Authorization: "Bearer abc" } });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ id: "u-abc" });
  });

  it("antwortet 403 bei einem Konto ohne Firma", async () => {
    const res = await appWith(async () => ({ id: "x" })).request("/me", { headers: { Authorization: "Bearer abc" } });
    expect(res.status).toBe(403);
  });

  it("antwortet 401 ohne Header", async () => {
    const res = await appWith(async () => ({ id: "x" })).request("/me");
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: "Bitte zuerst anmelden." });
  });

  it("antwortet 401 bei ungültigem Token, ohne den Grund zu nennen", async () => {
    const app = appWith(async () => {
      throw new Error("JWTExpired: Schlüssel xyz");
    });
    const res = await app.request("/me", { headers: { Authorization: "Bearer abc" } });
    expect(res.status).toBe(401);
    expect(await res.text()).not.toContain("xyz");
  });
});

import { Hono } from "hono";

/** GET /health: ohne Anmeldung, für Render (Health Check Path). Prüft nur, dass der Prozess lebt. */
export function createHealthRoute(): Hono {
  const route = new Hono();
  route.get("/health", (c) => c.json({ status: "ok" }));
  return route;
}

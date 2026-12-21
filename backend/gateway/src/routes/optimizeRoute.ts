import { Hono } from "hono";
import type { AuthVariables } from "../auth/authMiddleware";
import { optimizeRequestSchema } from "../validation/optimizeRequestSchema";
import { parseOrThrow } from "../validation/parseOrThrow";
import { readJsonBody } from "../validation/readJsonBody";
import type { GatewayServices } from "../wiring/gatewayServices";

/** POST /optimize: beste Reihenfolge der Stopps, Antwort `{ order: [Stopp-Ids] }`. */
export function createOptimizeRoute(services: GatewayServices): Hono<{ Variables: AuthVariables }> {
  const route = new Hono<{ Variables: AuthVariables }>();
  route.post("/optimize", async (c) => {
    const body = parseOrThrow(optimizeRequestSchema, await readJsonBody(c));
    const order = await services.optimize(
      body.start,
      body.stops,
      body.pinFirstStopId === undefined ? {} : { pinFirstStopId: body.pinFirstStopId },
    );
    return c.json({ order });
  });
  return route;
}

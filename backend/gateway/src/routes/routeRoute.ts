import { Hono } from "hono";
import type { AuthVariables } from "../auth/authMiddleware";
import { parseOrThrow } from "../validation/parseOrThrow";
import { readJsonBody } from "../validation/readJsonBody";
import { routeRequestSchema } from "../validation/routeRequestSchema";
import type { GatewayServices } from "../wiring/gatewayServices";

/** POST /route: Route von Start über alle Stopps, Tempolimits liefert der Anbieter je Teilstück. */
export function createRouteRoute(services: GatewayServices): Hono<{ Variables: AuthVariables }> {
  const route = new Hono<{ Variables: AuthVariables }>();
  route.post("/route", async (c) => {
    const { start, stops } = parseOrThrow(routeRequestSchema, await readJsonBody(c));
    return c.json(await services.routes.route(start, stops));
  });
  return route;
}

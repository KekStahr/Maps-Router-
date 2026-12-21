import { Hono } from "hono";
import type { AuthVariables } from "../auth/authMiddleware";
import { addressQuerySchema } from "../validation/addressQuerySchema";
import { parseOrThrow } from "../validation/parseOrThrow";
import type { GatewayServices } from "../wiring/gatewayServices";

/** GET /addresses?q=&lat=&lng=: Adressvorschläge. Der Geocoder-Schlüssel bleibt auf dem Server. */
export function createAddressesRoute(services: GatewayServices): Hono<{ Variables: AuthVariables }> {
  const route = new Hono<{ Variables: AuthVariables }>();
  route.get("/addresses", async (c) => {
    // Leere Parameter ("?lat=") zählen als nicht angegeben.
    const raw = Object.fromEntries(Object.entries(c.req.query()).filter(([, value]) => value !== ""));
    const { q, lat, lng } = parseOrThrow(addressQuerySchema, raw);
    const near = lat !== undefined && lng !== undefined ? { lat, lng } : undefined;
    return c.json(await services.addressSearch.suggest(q, near));
  });
  return route;
}

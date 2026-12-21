import type { Route, RouteLeg } from "@maps/domain";
import { createTestKeys } from "./auth/authTestKeys";
import { createJwtVerifier } from "./auth/createJwtVerifier";
import { createRateLimiter } from "./rate-limit/createRateLimiter";
import { createApp } from "./server";
import type { GatewayServices } from "./wiring/gatewayServices";

/** Nur für Tests: fertige App mit gültigem Token und Fake-Upstreams (kein Netz). */
const ISSUER = "https://abc.supabase.co/auth/v1";
export const start = { lat: 50.88, lng: 7.05 };
const leg = (distanceM: number): RouteLeg => ({
  shape: [start, start],
  maneuvers: [],
  speedLimits: [],
  distanceM,
  durationS: 10,
});

export function fakeServices(overrides: Partial<GatewayServices> = {}): GatewayServices {
  return {
    routes: { route: async (): Promise<Route> => ({ legs: [leg(100), leg(200)] }) },
    optimize: async (_s, stops) => stops.map((s) => s.id).reverse(),
    addressSearch: { suggest: async (q) => [{ label: `Treffer für ${q}`, position: start }] },
    ...overrides,
  };
}

export async function setup(services: GatewayServices = fakeServices(), limit = 100) {
  const keys = await createTestKeys(ISSUER);
  const app = createApp({
    verifyToken: createJwtVerifier({ getKey: keys.getKey, issuer: ISSUER }),
    rateLimiter: createRateLimiter({ limit, windowMs: 60_000 }),
    services,
  });
  const token = await keys.signToken();
  const call = (path: string, init: RequestInit = {}) =>
    app.request(path, { ...init, headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", ...init.headers } });
  const post = (path: string, body: unknown) => call(path, { method: "POST", body: JSON.stringify(body) });
  return { app, call, post };
}


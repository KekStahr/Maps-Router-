import { Hono } from "hono";
import type { AuthVariables } from "../auth/authMiddleware";
import { optimizeRequestSchema } from "../validation/optimizeRequestSchema";
import { parseOrThrow } from "../validation/parseOrThrow";
import { readJsonBody } from "../validation/readJsonBody";
import type { GatewayServices } from "../wiring/gatewayServices";

/** Arbeitszeit, wenn der Stopp keine eigene Angabe hat (wie `companies.service_minutes`). */
const DEFAULT_SERVICE_MINUTES = 75;
const iso = (ms: number): string => new Date(ms).toISOString();

/**
 * POST /optimize: beste Reihenfolge der Stopps, Antwort `{ order: [Stopp-Ids] }`.
 * Mit `departAt` zusätzlich `schedule`, `endAt` und `warnings`; mit `end` zudem `endArrival`.
 */
export function createOptimizeRoute(services: GatewayServices): Hono<{ Variables: AuthVariables }> {
  const route = new Hono<{ Variables: AuthVariables }>();
  route.post("/optimize", async (c) => {
    const body = parseOrThrow(optimizeRequestSchema, await readJsonBody(c));
    const pin = body.pinFirstStopId === undefined ? {} : { pinFirstStopId: body.pinFirstStopId };
    if (body.departAt === undefined) {
      return c.json({ order: await services.optimize(body.start, body.stops, pin) });
    }
    const result = await services.schedule(
      body.start,
      body.stops.map((s) => ({
        id: s.id,
        position: s.position,
        serviceS: (s.serviceMinutes ?? DEFAULT_SERVICE_MINUTES) * 60,
        ...((s.windowFrom !== undefined || s.windowTo !== undefined) && {
          window: {
            fromMs: s.windowFrom === undefined ? -Infinity : Date.parse(s.windowFrom),
            toMs: s.windowTo === undefined ? Infinity : Date.parse(s.windowTo),
          },
        }),
      })),
      {
        departAt: Date.parse(body.departAt),
        breakS: (body.breakMinutes ?? 0) * 60,
        mode: body.mode ?? "auto",
        ...(body.shiftEnd !== undefined && { shiftEndMs: Date.parse(body.shiftEnd) }),
        ...(body.end !== undefined && { end: body.end }),
        ...pin,
      },
    );
    return c.json({
      order: result.order,
      schedule: result.schedule.map((s) => ({ ...s, arriveAt: iso(s.arriveAt), startAt: iso(s.startAt), leaveAt: iso(s.leaveAt) })),
      endAt: iso(result.endAt),
      ...(result.endArrival !== undefined && { endArrival: iso(result.endArrival) }),
      warnings: result.warnings,
    });
  });
  return route;
}

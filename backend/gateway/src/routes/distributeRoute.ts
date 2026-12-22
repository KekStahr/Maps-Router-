import { Hono } from "hono";
import type { AuthVariables } from "../auth/authMiddleware";
import { distributeRequestSchema } from "../validation/distributeRequestSchema";
import { parseOrThrow } from "../validation/parseOrThrow";
import { readJsonBody } from "../validation/readJsonBody";
import type { GatewayServices } from "../wiring/gatewayServices";

const iso = (ms: number): string => new Date(ms).toISOString();

/**
 * POST /distribute: Stopps eines Tages auf Techniker verteilen.
 * Antwort `{ assignments: [{ technicianId, order, schedule, endAt, endArrival?, workMinutes }], unassigned: [{ stopId, reason }] }`.
 */
export function createDistributeRoute(services: GatewayServices): Hono<{ Variables: AuthVariables }> {
  const route = new Hono<{ Variables: AuthVariables }>();
  route.post("/distribute", async (c) => {
    const body = parseOrThrow(distributeRequestSchema, await readJsonBody(c));
    const parkingS = (body.parkingMinutes ?? 0) * 60;
    const result = await services.distribute(
      body.technicians.map((t) => ({
        id: t.id,
        start: t.start,
        ...(t.end && { end: t.end }),
        shiftStartMs: Date.parse(t.shiftStart),
        shiftEndMs: Date.parse(t.shiftEnd),
        breakS: (t.breakMinutes ?? 0) * 60,
      })),
      body.stops.map((s) => ({
        id: s.id,
        position: { lat: s.lat, lng: s.lng },
        serviceS: s.serviceMinutes * 60 + parkingS,
        ...((s.windowFrom !== undefined || s.windowTo !== undefined) && {
          window: {
            fromMs: s.windowFrom === undefined ? -Infinity : Date.parse(s.windowFrom),
            toMs: s.windowTo === undefined ? Infinity : Date.parse(s.windowTo),
          },
        }),
      })),
    );
    return c.json({
      assignments: result.assignments.map((a) => ({
        technicianId: a.technicianId,
        order: a.order,
        schedule: a.schedule.map((s) => ({ ...s, arriveAt: iso(s.arriveAt), startAt: iso(s.startAt), leaveAt: iso(s.leaveAt) })),
        endAt: iso(a.endAt),
        ...(a.endArrivalAt !== undefined && { endArrival: iso(a.endArrivalAt) }),
        workMinutes: a.workMinutes,
      })),
      unassigned: result.unassigned,
    });
  });
  return route;
}

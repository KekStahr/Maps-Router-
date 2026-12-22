import type { LatLng } from "@maps/domain";
import type { GatewayClient, OptimizeInput, PlanResult } from "../gateway/createGatewayClient";
import { isClosed, remainingStops } from "./remainingStops";
import type { StopRowStatus } from "./tourRows";

export interface OptimizableStop extends LatLng {
  readonly id: string;
  readonly status: StopRowStatus;
  readonly serviceMinutes?: number;
  readonly windowFrom?: string;
  readonly windowTo?: string;
}

/** Zeitangaben für die Planung, siehe `OptimizeInput`. */
export type PlanOptions = Pick<OptimizeInput, "departAt" | "shiftEnd" | "breakMinutes" | "end" | "mode">;

/**
 * Plan der noch nicht erledigten Stopps: Der gerade angefahrene bleibt fest, der Rest wird ab `start`
 * optimiert (oder nur durchgerechnet). `order` enthält davor die erledigten und übersprungenen Stopps.
 */
export async function planRemaining(
  gateway: Pick<GatewayClient, "plan">,
  start: LatLng,
  stops: readonly OptimizableStop[],
  options: PlanOptions = {},
): Promise<PlanResult> {
  const done = stops.filter(isClosed).map((s) => s.id);
  const remaining = remainingStops(stops);
  if (remaining.length === 0) return { order: done };
  const current = remaining.find((s) => s.status !== "offen");
  const result = await gateway.plan({
    start,
    stops: remaining.map(({ id, lat, lng, serviceMinutes, windowFrom, windowTo }) => ({
      id,
      position: { lat, lng },
      ...(serviceMinutes !== undefined && { serviceMinutes }),
      ...(windowFrom !== undefined && { windowFrom }),
      ...(windowTo !== undefined && { windowTo }),
    })),
    ...(current && { pinFirstStopId: current.id }),
    ...options,
  });
  return { ...result, order: [...done, ...result.order] };
}

/** Neue Reihenfolge aller Stopps: Erledigte bleiben vorn, der gerade angefahrene bleibt fest. */
export async function optimizeRemaining(
  gateway: Pick<GatewayClient, "optimize">,
  start: LatLng,
  stops: readonly OptimizableStop[],
): Promise<string[]> {
  const done = stops.filter(isClosed).map((s) => s.id);
  const remaining = remainingStops(stops);
  if (remaining.length === 0) return done;
  const current = remaining.find((s) => s.status !== "offen");
  const order = await gateway.optimize({
    start,
    stops: remaining.map((s) => ({ id: s.id, position: { lat: s.lat, lng: s.lng } })),
    ...(current && { pinFirstStopId: current.id }),
  });
  return [...done, ...order];
}

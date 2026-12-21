import type { StopToOrder, VroomResponse } from "./vroomTypes";

/** Liest die Job-Schritte der ersten Route und gibt die Stopp-Ids in dieser Reihenfolge zurück. */
export function mapOptimizeResponse(
  response: VroomResponse,
  stops: readonly StopToOrder[],
): string[] {
  if (response.unassigned && response.unassigned.length > 0) {
    const ids = response.unassigned.map((u) => stops[u.id]?.id ?? String(u.id));
    throw new Error(`VROOM konnte diese Stopps nicht einplanen: ${ids.join(", ")}`);
  }
  const steps = response.routes[0]?.steps ?? [];
  const order: string[] = [];
  for (const step of steps) {
    if (step.type !== "job" || step.id === undefined) continue;
    const stop = stops[step.id];
    if (!stop) throw new Error(`VROOM meldet unbekannte Job-Id ${step.id}`);
    order.push(stop.id);
  }
  return order;
}

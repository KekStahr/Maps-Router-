import type { LatLng } from "@maps/domain";
import type { TravelMatrixProvider } from "@maps/routing-client";
import { distributeTours, roadEstimateMatrix, type DistributedTour, type DistributeToursResult, type TimeWindow, type UnassignedStop } from "@maps/tour-optimizer";
import type { ScheduleStops } from "./gatewayServices";
import { scheduleWithMatrix } from "./scheduleWithMatrix";

export interface TechnicianToDistribute {
  readonly id: string;
  readonly start: LatLng;
  readonly end?: LatLng;
  readonly shiftStartMs: number;
  readonly shiftEndMs: number;
  readonly breakS: number;
}

export interface StopToDistribute {
  readonly id: string;
  readonly position: LatLng;
  /** Arbeitszeit inkl. Parken. */
  readonly serviceS: number;
  readonly window?: TimeWindow;
}

/** Verteilt Stopps auf Techniker. Zeiten in Epoch-ms. */
export type DistributeStops = (
  technicians: readonly TechnicianToDistribute[],
  stops: readonly StopToDistribute[],
) => Promise<DistributeToursResult>;

/** Alle Punkte einmal, Index je Punkt (für die geschätzte Matrix). */
function pointIndex() {
  const points: LatLng[] = [];
  const seen = new Map<string, number>();
  const indexOf = (p: LatLng): number => {
    const key = `${p.lat},${p.lng}`;
    let index = seen.get(key);
    if (index === undefined) {
      index = points.push(p) - 1;
      seen.set(key, index);
    }
    return index;
  };
  return { points, indexOf };
}

/**
 * Zwei Schritte, damit eine Planung wenige Credits kostet:
 * 1. Verteilen mit geschätzten Fahrzeiten (`roadEstimateMatrix`, keine Anfrage beim Anbieter).
 * 2. Je Techniker echte Matrix nur seiner Punkte und dieselbe Optimierung wie /optimize. Reißt eine Tour mit echten
 *    Zeiten einen Termin oder die Schicht, fallen die betroffenen Stopps (bei der Schicht: der letzte) heraus und
 *    kommen zu `unassigned`. Keine zweite Verteilung. Wiederholte Matrizen kommen aus dem Cache des Anbieters.
 */
export function distributeWithMatrix(
  matrixProvider: TravelMatrixProvider,
  schedule: ScheduleStops = scheduleWithMatrix(matrixProvider),
): DistributeStops {
  return async (technicians, stops) => {
    const { points, indexOf } = pointIndex();
    const rough = distributeTours({
      technicians: technicians.map((t) => ({
        id: t.id,
        startIndex: indexOf(t.start),
        ...(t.end && { endIndex: indexOf(t.end) }),
        shiftStartMs: t.shiftStartMs,
        shiftEndMs: t.shiftEndMs,
        breakS: t.breakS,
      })),
      stops: stops.map((s) => ({ id: s.id, matrixIndex: indexOf(s.position), serviceS: s.serviceS, ...(s.window && { window: s.window }) })),
      matrix: roadEstimateMatrix(points),
    });
    const byId = new Map(stops.map((s) => [s.id, s]));
    const unassigned: UnassignedStop[] = [...rough.unassigned];
    const assignments: DistributedTour[] = [];
    // Nacheinander: eine Matrix-Anfrage nach der anderen beim Anbieter.
    for (const [i, rough_] of rough.assignments.entries()) {
      const tech = technicians[i] as TechnicianToDistribute;
      let current = rough_.order.map((id) => byId.get(id) as StopToDistribute);
      for (;;) {
        if (current.length === 0) {
          assignments.push({ technicianId: tech.id, order: [], schedule: [], endAt: tech.shiftStartMs, workMinutes: 0 });
          break;
        }
        const r = await schedule(tech.start, current, {
          departAt: tech.shiftStartMs,
          shiftEndMs: tech.shiftEndMs,
          breakS: tech.breakS,
          mode: "auto",
          ...(tech.end && { end: tech.end }),
        });
        const late = r.warnings.flatMap((w) => (w.kind === "window" ? [w.stopId] : []));
        const drop = late.length > 0 ? late : r.warnings.some((w) => w.kind === "shift") ? r.order.slice(-1) : [];
        if (drop.length > 0) {
          for (const stopId of drop) unassigned.push({ stopId, reason: late.length > 0 ? "window" : "shift" });
          current = current.filter((s) => !drop.includes(s.id));
          continue;
        }
        const finish = r.endArrival ?? r.endAt;
        assignments.push({
          technicianId: tech.id,
          order: r.order,
          schedule: r.schedule,
          endAt: r.endAt,
          ...(r.endArrival !== undefined && { endArrivalAt: r.endArrival }),
          workMinutes: Math.round((finish - tech.shiftStartMs) / 60_000 - (r.breakTaken ? tech.breakS / 60 : 0)),
        });
        break;
      }
    }
    return { assignments, unassigned };
  };
}

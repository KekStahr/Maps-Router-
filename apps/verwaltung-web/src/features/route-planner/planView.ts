import type { PlanResult } from "@maps/backend-client";

export interface PlanRow {
  readonly id: string;
  readonly label: string;
  readonly arriveAt: string;
  readonly startAt: string;
  readonly leaveAt: string;
  /** Wartezeit vor dem Termin und Arbeitszeit in Minuten. */
  readonly waitMin: number;
  readonly workMin: number;
  /** Minuten nach dem Ende des Zeitfensters, 0 = pünktlich. */
  readonly lateMin: number;
  readonly missed: boolean;
}

export interface PlanView {
  readonly rows: readonly PlanRow[];
  readonly endAt: string;
  /** Der Tag endet nach der Schicht. */
  readonly overShift: boolean;
  /** Ankunft am Ziel (Zuhause, Filiale), wenn die Tour eines hat. */
  readonly endArrival?: string;
}

const minutes = (ms: number) => Math.round(ms / 60000);

/**
 * Anzeigeform des Gateway-Plans. Fehlt `schedule` (älteres Gateway), gibt es keine Zeiten: `undefined`.
 * Warnungen kommen vom Gateway, sonst werden sie aus Verspätung und Schichtende abgeleitet.
 */
export function buildPlanView(
  plan: PlanResult | undefined,
  labelOf: (id: string) => string,
  shiftEndIso: string | undefined,
): PlanView | undefined {
  const schedule = plan?.schedule;
  if (!plan || !schedule || schedule.length === 0) return undefined;
  const missedByGateway = new Set((plan.warnings ?? []).flatMap((w) => (w.kind === "window" ? [w.stopId] : [])));
  const rows = schedule.map((s): PlanRow => ({
    id: s.id,
    label: labelOf(s.id),
    arriveAt: s.arriveAt,
    startAt: s.startAt,
    leaveAt: s.leaveAt,
    waitMin: minutes(s.waitS * 1000),
    workMin: minutes(Date.parse(s.leaveAt) - Date.parse(s.startAt)),
    lateMin: minutes(s.lateS * 1000),
    missed: missedByGateway.has(s.id) || s.lateS > 0,
  }));
  const endAt = plan.endAt ?? schedule[schedule.length - 1]!.leaveAt;
  const overShift =
    (plan.warnings ?? []).some((w) => w.kind === "shift") ||
    (shiftEndIso !== undefined && Date.parse(endAt) > Date.parse(shiftEndIso));
  return { rows, endAt, overShift, ...(plan.endArrival && { endArrival: plan.endArrival }) };
}

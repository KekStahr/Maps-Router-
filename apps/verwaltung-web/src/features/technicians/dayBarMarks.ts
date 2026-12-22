import type { FullTour } from "../../data/rows";

export interface DayTick {
  /** 0 = Schichtbeginn, 1 = Schichtende. */
  readonly at: number;
  readonly kind: "done" | "open" | "late";
}

export interface DayBarMarks {
  readonly ticks: readonly DayTick[];
  /** Wo "jetzt" liegt, 0 bis 1. */
  readonly now: number;
}

const LATE_MS = 15 * 60 * 1000;

/** Marken für die Tagesleiste: wo die Stopps liegen und wo "jetzt" ist. */
export function dayBarMarks(tour: FullTour | undefined, shiftStart: string, shiftEnd: string, now: number): DayBarMarks {
  const from = Date.parse(shiftStart);
  const span = Date.parse(shiftEnd) - from;
  const pos = (time: number) => (span > 0 ? Math.min(1, Math.max(0, (time - from) / span)) : 0);
  const ticks = (tour?.stops ?? []).flatMap((s): DayTick[] => {
    const iso = s.status === "erledigt" ? (s.arrived_at ?? s.eta_at) : (s.eta_at ?? s.planned_at);
    if (iso === null) return [];
    const late = s.status !== "erledigt" && s.eta_at !== null && s.planned_at !== null && Date.parse(s.eta_at) - Date.parse(s.planned_at) >= LATE_MS;
    return [{ at: pos(Date.parse(iso)), kind: s.status === "erledigt" ? "done" : late ? "late" : "open" }];
  });
  return { ticks, now: pos(now) };
}

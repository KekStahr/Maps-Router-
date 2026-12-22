import type { ScheduleResult } from "./types";

/** Kosten einer Zeitplanung, lexikografisch: [Verspätung gesamt (s), Überstunden (s), Ende (ms)]. */
export function scheduledCost(result: ScheduleResult, shiftEndMs: number | undefined): [number, number, number] {
  const late = result.stops.reduce((sum, s) => sum + s.lateS, 0);
  const end = result.endArrivalAt ?? result.endAt;
  const over = shiftEndMs === undefined ? 0 : Math.max(0, end - shiftEndMs);
  return [late, over, end];
}

export function isCheaper(a: readonly number[], b: readonly number[]): boolean {
  for (let i = 0; i < a.length; i++) {
    const x = a[i] as number;
    const y = b[i] as number;
    if (x !== y) return x < y;
  }
  return false;
}

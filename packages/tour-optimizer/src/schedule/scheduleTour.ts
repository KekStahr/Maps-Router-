import { cell } from "../matrix/cell";
import type { ScheduledStop, ScheduleInput, ScheduleResult, ScheduleWarning } from "./types";

const SIX_HOURS_MS = 6 * 3600_000;

/**
 * Rechnet die Uhrzeiten einer festen Reihenfolge: fahren, bei zu frühem Eintreffen bis zum Termin warten,
 * arbeiten, weiter. Die Pause (einmal) kommt vor den ersten Stopp, der später als 6 h nach Abfahrt beginnen würde.
 */
export function scheduleTour(input: ScheduleInput): ScheduleResult {
  const { matrix, order, departAt, serviceS, windows, shiftEndMs, breakS = 0, endIndex } = input;
  const stops: ScheduledStop[] = [];
  const warnings: ScheduleWarning[] = [];
  let breakBeforeStop: number | null = null;
  let previous = 0;
  let clock = departAt;
  for (const stop of order) {
    const arriveAt = clock + cell(matrix, previous, stop) * 1000;
    const window = windows?.[stop];
    let ready = arriveAt;
    if (breakBeforeStop === null && breakS > 0 && Math.max(arriveAt, window?.fromMs ?? 0) - departAt > SIX_HOURS_MS) {
      breakBeforeStop = stop;
      ready += breakS * 1000;
    }
    const startAt = Math.max(ready, window?.fromMs ?? ready);
    const lateS = window && startAt > window.toMs ? Math.ceil((startAt - window.toMs) / 1000) : 0;
    if (lateS > 0) warnings.push({ kind: "window", stopIndex: stop });
    clock = startAt + (serviceS[stop] ?? 0) * 1000;
    stops.push({ stopIndex: stop, arriveAt, startAt, leaveAt: clock, waitS: (startAt - ready) / 1000, lateS });
    previous = stop;
  }
  const endArrivalAt = endIndex === undefined ? undefined : clock + cell(matrix, previous, endIndex) * 1000;
  if (shiftEndMs !== undefined && (endArrivalAt ?? clock) > shiftEndMs) warnings.push({ kind: "shift" });
  return { stops, endAt: clock, ...(endArrivalAt !== undefined && { endArrivalAt }), warnings, breakBeforeStop };
}

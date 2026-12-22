import { cell } from "../matrix/cell";
import type { DistributedStop, DistributeToursInput } from "./types";

const SIX_HOURS_MS = 6 * 3600_000;

export interface RouteStats {
  /** Summe der Verspätungen (s) und Überstunden (s). Zulässig ist eine Tour nur, wenn beides 0 ist. */
  readonly lateS: number;
  readonly overS: number;
  readonly driveS: number;
  readonly workS: number;
  readonly endAt: number;
  readonly endArrivalAt: number | undefined;
}

export const feasible = (r: RouteStats) => r.lateS === 0 && r.overS === 0;

/**
 * Uhrzeiten einer Tour wie `scheduleTour`, aber mit beliebigem Start-Index und ohne Kopien (wird sehr oft gerufen).
 * `seq` = Indizes in `input.stops`. Mit `out` werden die Zeiten pro Stopp mitgeschrieben.
 */
export function evalRoute(input: DistributeToursInput, tech: number, seq: readonly number[], out?: DistributedStop[]): RouteStats {
  const t = input.technicians[tech];
  if (!t) throw new RangeError(`Techniker ${tech} fehlt`);
  const breakS = t.breakS ?? 0;
  const departAt = t.shiftStartMs;
  let previous = t.startIndex;
  let clock = departAt;
  let breakTaken = false;
  let lateS = 0;
  let driveS = 0;
  for (const index of seq) {
    const stop = input.stops[index];
    if (!stop) throw new RangeError(`Stopp ${index} fehlt`);
    const drive = cell(input.matrix, previous, stop.matrixIndex);
    driveS += drive;
    const arriveAt = clock + drive * 1000;
    const window = stop.window;
    let ready = arriveAt;
    if (!breakTaken && breakS > 0 && Math.max(arriveAt, window?.fromMs ?? 0) - departAt > SIX_HOURS_MS) {
      breakTaken = true;
      ready += breakS * 1000;
    }
    const startAt = Math.max(ready, window?.fromMs ?? ready);
    const late = window && startAt > window.toMs ? Math.ceil((startAt - window.toMs) / 1000) : 0;
    lateS += late;
    clock = startAt + stop.serviceS * 1000;
    out?.push({ id: stop.id, arriveAt, startAt, leaveAt: clock, waitS: (startAt - ready) / 1000, lateS: late });
    previous = stop.matrixIndex;
  }
  let endArrivalAt: number | undefined;
  if (t.endIndex !== undefined && seq.length > 0) {
    const back = cell(input.matrix, previous, t.endIndex);
    driveS += back;
    endArrivalAt = clock + back * 1000;
  }
  const finish = endArrivalAt ?? clock;
  const overS = Math.max(0, Math.ceil((finish - t.shiftEndMs) / 1000));
  const workS = seq.length === 0 ? 0 : (finish - departAt) / 1000 - (breakTaken ? breakS : 0);
  return { lateS, overS, driveS, workS, endAt: clock, endArrivalAt };
}

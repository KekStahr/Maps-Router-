import { formatTime } from "../../lib/formatTime";
import type { PlanStop } from "./mergeStops";

const LATE_MS = 15 * 60 * 1000;

export interface StopTiming {
  /** "ca. 14:35" */
  readonly eta?: string;
  /** "ca. 25 min später als geplant", erst ab 15 Minuten. */
  readonly lateHint?: string;
}

/** Ankunftszeit und Verspätungshinweis, nur für Stopps, die noch nicht erledigt sind. */
export function stopTiming(stop: Pick<PlanStop, "status" | "etaAt" | "plannedAt">): StopTiming {
  if (stop.status === "erledigt" || stop.etaAt === null) return {};
  const eta = `ca. ${formatTime(stop.etaAt)}`;
  if (stop.plannedAt === null) return { eta };
  const lateMs = Date.parse(stop.etaAt) - Date.parse(stop.plannedAt);
  if (!(lateMs >= LATE_MS)) return { eta };
  return { eta, lateHint: `ca. ${Math.round(lateMs / 60000)} min später als geplant` };
}

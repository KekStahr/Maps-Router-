import type { FullTour, LiveRow } from "../../data/rows";
import { isRecent } from "./liveFreshness";
import { expectsNoPosition } from "./phase";

/** Der Zustand, den man auf einen Blick sehen will: fährt, wartet, verspätet oder unbekannt. */
export type LiveKind = "moving" | "waiting" | "late" | "idle";

const LATE_MS = 15 * 60 * 1000;
const MOVING_MPS = 0.8;

export interface LiveState {
  readonly kind: LiveKind;
  /** Das Wort dazu, damit der Zustand nicht nur an der Farbe hängt. */
  readonly word: string;
}

function isLate(tour: FullTour | undefined): boolean {
  return (tour?.stops ?? []).some(
    (s) => s.status !== "erledigt" && s.eta_at !== null && s.planned_at !== null && Date.parse(s.eta_at) - Date.parse(s.planned_at) >= LATE_MS,
  );
}

export function liveState(tour: FullTour | undefined, row: LiveRow | undefined, now: number): LiveState {
  if (isLate(tour)) return { kind: "late", word: "Verspätet" };
  if (row?.paused_at) return { kind: "waiting", word: "Pause" };
  if (row && isRecent(row.updated_at, now)) {
    return (row.speed_mps ?? 0) > MOVING_MPS ? { kind: "moving", word: "Fährt" } : { kind: "waiting", word: "Steht" };
  }
  if (row) return { kind: "idle", word: "Position nicht aktuell" };
  return { kind: "idle", word: expectsNoPosition(tour) ? "Nicht unterwegs" : "Keine Position" };
}

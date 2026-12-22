import type { DayEndChoice, StopStatus } from "@maps/domain";

/** Wo der Techniker gerade im Tag steht. */
export type TourPhase =
  | "none"
  /** Tour geplant, noch nicht losgefahren. */
  | "ready"
  | "driving"
  | "at-stop"
  /** Ein Kunde ist fertig, der nächste noch nicht gestartet. */
  | "between-stops"
  /** Letzter Kunde fertig, Feierabend noch nicht gewählt. */
  | "choose-day-end"
  | "heading-home"
  | "heading-branch"
  /** An der Filiale angekommen. */
  | "finished";

export interface TourProgress {
  readonly stops: readonly { readonly status: StopStatus; readonly arrived_at: string | null }[];
  readonly day_end: { readonly choice: DayEndChoice; readonly arrived_at: string | null } | null;
}

/**
 * Leitet die Phase aus den gespeicherten Daten ab, statt sie extra zu merken:
 * So stimmt sie nach einem App-Neustart und ist in App und Büro immer gleich.
 */
export function tourPhase(tour: TourProgress | undefined): TourPhase {
  if (!tour || tour.stops.length === 0) return "none";
  if (tour.day_end) {
    if (tour.day_end.choice === "nach-hause") return "heading-home";
    return tour.day_end.arrived_at === null ? "heading-branch" : "finished";
  }
  const current = tour.stops.find((s) => s.status === "unterwegs");
  if (current) return current.arrived_at === null ? "driving" : "at-stop";
  if (tour.stops.every((s) => s.status === "erledigt")) return "choose-day-end";
  return tour.stops.some((s) => s.status === "erledigt") ? "between-stops" : "ready";
}

const TRACKING: ReadonlySet<TourPhase> = new Set<TourPhase>([
  "driving",
  "at-stop",
  "between-stops",
  "choose-day-end",
  "heading-branch",
]);

/** Sieht das Büro die Position? Die Datenbank erzwingt dieselbe Regel (`private.may_share_position`). */
export function isTracking(phase: TourPhase): boolean {
  return TRACKING.has(phase);
}

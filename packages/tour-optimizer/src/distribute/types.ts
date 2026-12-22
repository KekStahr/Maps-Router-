import type { TimeWindow } from "../schedule/types";

/** Techniker mit Matrix-Index von Start und (optional) Endpunkt. Zeiten in Epoch-ms, Dauer in Sekunden. */
export interface DistributeTechnician {
  readonly id: string;
  readonly startIndex: number;
  readonly endIndex?: number;
  readonly shiftStartMs: number;
  readonly shiftEndMs: number;
  /** Pause, eingeplant wie bei `scheduleTour` (einmal, vor dem ersten Stopp nach 6 h). Standard 0. */
  readonly breakS?: number;
}

export interface DistributeStop {
  readonly id: string;
  readonly matrixIndex: number;
  /** Arbeit beim Kunden inkl. Parken. */
  readonly serviceS: number;
  readonly window?: TimeWindow;
}

export interface DistributeToursInput {
  /** Fahrzeit in Sekunden zwischen allen Punkten (Starts, Endpunkte, Stopps). */
  readonly matrix: readonly (readonly number[])[];
  readonly technicians: readonly DistributeTechnician[];
  readonly stops: readonly DistributeStop[];
  /** Für die zufällige Reihenfolge der Verbesserungsschritte. Gleicher Seed = gleiches Ergebnis. */
  readonly seed?: number;
}

export interface DistributedStop {
  readonly id: string;
  readonly arriveAt: number;
  readonly startAt: number;
  readonly leaveAt: number;
  readonly waitS: number;
  readonly lateS: number;
}

export interface DistributedTour {
  readonly technicianId: string;
  readonly order: string[];
  readonly schedule: DistributedStop[];
  /** Abfahrt beim letzten Stopp (ohne Stopps: Schichtbeginn). */
  readonly endAt: number;
  /** Ankunft am Endpunkt, nur mit `endIndex`. */
  readonly endArrivalAt?: number;
  /** Arbeitszeit ohne Pause, von Abfahrt bis Ankunft am Endpunkt (bzw. letzter Stopp). */
  readonly workMinutes: number;
}

/** window: kein Techniker schafft den Termin, selbst als einzigen Stopp. shift: passt in keine Schicht mehr. */
export interface UnassignedStop {
  readonly stopId: string;
  readonly reason: "window" | "shift";
}

export interface DistributeToursResult {
  readonly assignments: DistributedTour[];
  readonly unassigned: UnassignedStop[];
}

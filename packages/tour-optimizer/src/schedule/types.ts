/** Kundentermin in Epoch-Millisekunden: Arbeitsbeginn frühestens `fromMs`, spätestens `toMs`. */
export interface TimeWindow {
  readonly fromMs: number;
  readonly toMs: number;
}

/** Eingabe der Zeitrechnung. Arrays mit Stopp-Index 1..n (Index 0 = Start bleibt ungenutzt). */
export interface ScheduleInput {
  /** Fahrzeit in Sekunden, Index 0 = Start. */
  readonly matrix: readonly (readonly number[])[];
  /** Besuchsreihenfolge als Stopp-Indizes 1..n. */
  readonly order: readonly number[];
  /** Abfahrt am Start (Epoch-ms). */
  readonly departAt: number;
  /** Arbeitszeit beim Kunden pro Stopp in Sekunden (inkl. Parken). */
  readonly serviceS: readonly number[];
  /** Kundentermin pro Stopp, `undefined` = frei. */
  readonly windows?: readonly (TimeWindow | undefined)[];
  /** Schichtende (Epoch-ms). */
  readonly shiftEndMs?: number;
  /** Matrix-Index des festen Endpunkts (z.B. Zuhause), Fahrt dorthin nach dem letzten Stopp. Kein Stopp. */
  readonly endIndex?: number;
  /** Pause in Sekunden (ArbZG §4: bei mehr als 6 h Arbeit 30 min). Standard 0. */
  readonly breakS?: number;
}

export interface ScheduledStop {
  readonly stopIndex: number;
  readonly arriveAt: number;
  readonly startAt: number;
  readonly leaveAt: number;
  /** Wartezeit vor dem Termin (ohne Pause). */
  readonly waitS: number;
  /** Verspätung gegenüber dem Terminende, 0 wenn pünktlich. */
  readonly lateS: number;
}

export type ScheduleWarning =
  | { readonly kind: "window"; readonly stopIndex: number }
  | { readonly kind: "shift" };

export interface ScheduleResult {
  readonly stops: ScheduledStop[];
  readonly endAt: number;
  /** Ankunft am Endpunkt (nur mit `endIndex`); dann bezieht sich die Schicht-Warnung darauf. */
  readonly endArrivalAt?: number;
  readonly warnings: ScheduleWarning[];
  /** Vor diesem Stopp liegt die Pause (null = keine nötig oder keine eingeplant). */
  readonly breakBeforeStop: number | null;
}

/** Eingabe der Optimierung: wie `ScheduleInput`, aber ohne Reihenfolge, dafür optional ein fester erster Stopp. */
export type ScheduledTourInput = Omit<ScheduleInput, "order"> & { readonly pinnedFirst?: number };

export interface ScheduledTourResult extends ScheduleResult {
  readonly order: number[];
}

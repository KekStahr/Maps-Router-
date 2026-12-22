import type { StartFrom, DayEndRow, LivePositionRow, ProfileAddressRow, StopRow, TourRow } from "@maps/backend-client";

// Kurze Namen für die Zeilentypen aus backend-client, damit die Features nur von hier importieren.
export type FullStop = StopRow;
export type FullDayEnd = DayEndRow;
export type FullTour = TourRow;
/** Live-Position: lat und lng sind null, wenn die Position aus ist. */
export type LiveRow = LivePositionRow;

export interface Technician extends ProfileAddressRow {
  readonly id: string;
  readonly display_name: string;
  readonly phone: string | null;
  /** Eigene Schicht, "07:30:00". Beide leer = Firmenvorgabe. */
  readonly shift_start: string | null;
  readonly shift_end: string | null;
  /** Eigene Pause und Einsatzdauer in Minuten. null = Firmenvorgabe. */
  readonly break_minutes: number | null;
  readonly service_minutes: number | null;
  /** Wo der Tag endet: zu Hause oder in einer Filiale (end_branch_id, leer = Hauptadresse). */
  readonly end_from: StartFrom;
  readonly end_branch_id: string | null;
}

/** Gerätearten, wie die Datenbank sie kennt (tour_stops.device). */
export type { Device } from "@maps/backend-client";

/** Firmenweite Vorgaben für die Planung (Spalten von `companies`). Zeiten als "07:30:00". */
export interface CompanySettings {
  readonly shift_start: string;
  readonly shift_end: string;
  readonly break_minutes: number;
  readonly service_minutes: number;
  readonly parking_minutes: number;
  readonly device_minutes: Readonly<Record<string, number>>;
  readonly activity_retention_days: number;
  /** Darf die Handy-App einen Blitzerwarner anbieten? Voreinstellung: nein. */
  readonly speed_camera_allowed: boolean;
  /** Telefon der Zentrale, die Techniker rufen dort an. */
  readonly office_phone: string | null;
  /** Dürfen Techniker einen nicht erreichten Kunden später noch einmal versuchen, oder ihn überspringen? */
  readonly tech_may_retry: boolean;
  readonly tech_may_skip: boolean;
}

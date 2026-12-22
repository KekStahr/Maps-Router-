import type { DayEndChoice, StopStatus } from "@maps/domain";

/** Status in der Datenbank (enthält "nicht-erreicht" und "uebersprungen", siehe StopStatus). */
export type StopRowStatus = StopStatus;

/** Zeilen, wie sie aus der Datenbank kommen (siehe backend/supabase/migrations). */
export interface StopRow {
  readonly id: string;
  readonly tour_id: string;
  readonly position: number;
  readonly label: string;
  readonly address: string;
  readonly lat: number;
  readonly lng: number;
  readonly status: StopRowStatus;
  readonly note: string | null;
  readonly phone: string | null;
  readonly arrived_at: string | null;
  readonly eta_at: string | null;
  /** Erste geschätzte Ankunft, Vergleichswert für Verspätung. */
  readonly planned_at: string | null;
  readonly done_note: string | null;
  /** Termin beim Kunden: frühester und spätester Beginn. */
  readonly window_from: string | null;
  readonly window_to: string | null;
  /** Abweichende Arbeitsdauer in Minuten, sonst Gerät oder Firmenvorgabe. */
  readonly service_minutes: number | null;
  readonly device: Device | null;
  /** Etage/Lage beim Kunden, z. B. "3. OG" (max. 50 Zeichen). `note` ist der Infotext der Verwaltung ("Was ist kaputt?", max. 2000). */
  readonly floor: string | null;
  /** Wie oft der Kunde nicht erreicht wurde, wann zuletzt, und die Notiz dazu (max. 500). Setzt nur report_stop_unreachable. */
  readonly attempts: number;
  readonly last_unreachable_at: string | null;
  readonly outcome_note: string | null;
}

export type Device = "waschmaschine" | "spuelmaschine" | "kuehlschrank" | "trockner" | "herd" | "sonstiges";

export interface DayEndRow {
  readonly choice: DayEndChoice;
  readonly chosen_at: string;
  /** Ankunft an der Filiale. */
  readonly arrived_at: string | null;
  readonly branch: { readonly name: string } | null;
}

/** Eine Tour mit Stopps (sortiert) und Feierabend-Wahl. */
export interface TourRow {
  readonly id: string;
  readonly technician_id: string;
  readonly date: string;
  readonly start_lat: number;
  readonly start_lng: number;
  /** auto = Planer sortiert, manuell = Reihenfolge der Verwaltung bleibt. */
  readonly planning: "auto" | "manuell";
  /** Fester Endpunkt der Tour (z.B. Zuhause), von der Verwaltung gesetzt. Beide Koordinaten oder keine. */
  readonly end_lat: number | null;
  readonly end_lng: number | null;
  readonly end_label: string | null;
  readonly stops: readonly StopRow[];
  readonly day_end: DayEndRow | null;
}

/** Position aus = `lat` und `lng` sind `null`. */
export interface LivePositionRow {
  readonly technician_id: string;
  readonly lat: number | null;
  readonly lng: number | null;
  readonly heading: number | null;
  readonly speed_mps: number | null;
  readonly updated_at: string;
  /** Gesetzt = Pause oder private Fahrt, dann ist auch die Position leer. */
  readonly paused_at: string | null;
}

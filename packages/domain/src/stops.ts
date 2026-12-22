import type { LatLng } from "./geo";

/** "nicht-erreicht": Kunde nicht angetroffen, Stopp bleibt aktuell. "uebersprungen": fällt aus der Tour (nur per report_stop_unreachable). */
export type StopStatus = "offen" | "unterwegs" | "erledigt" | "nicht-erreicht" | "uebersprungen";

/** Eine Adresse, die ein Techniker anfahren soll. */
export interface Stop {
  readonly id: string;
  readonly label: string;
  readonly address: string;
  readonly position: LatLng;
  readonly status: StopStatus;
  readonly note?: string;
  readonly phone?: string;
}

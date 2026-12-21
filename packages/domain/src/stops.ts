import type { LatLng } from "./geo";

export type StopStatus = "offen" | "unterwegs" | "erledigt";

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

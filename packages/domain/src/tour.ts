import type { LatLng } from "./geo";
import type { Stop } from "./stops";

/** Wohin der Techniker nach dem letzten Stopp fährt. Nur die Verwaltung sieht diese Wahl. */
export type DayEndChoice = "nach-hause" | "filiale";

/** Die Tour eines Technikers für den Tag. `stops` ist bereits optimal sortiert. */
export interface Tour {
  readonly id: string;
  readonly technicianId: string;
  readonly start: LatLng;
  readonly stops: readonly Stop[];
  readonly dayEnd?: DayEndChoice;
}

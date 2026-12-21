import type { LatLng } from "@maps/domain";

/** Fahrzeiten und Strecken zwischen allen Punkten. `[von][nach]`, gleiche Reihenfolge wie `points`. */
export interface TravelMatrix {
  readonly durationsS: number[][];
  readonly distancesM: number[][];
}

/** Austauschbare Fahrzeit-Matrix (Geoapify im Test, eigenes Valhalla/VROOM später). */
export interface TravelMatrixProvider {
  matrix(points: readonly LatLng[]): Promise<TravelMatrix>;
}

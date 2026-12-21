/** Eingabe: Fahrzeit-Matrix in Sekunden. Index 0 = Start, 1..n = Stopps in Eingabereihenfolge. */
export interface TourInput {
  readonly matrix: readonly (readonly number[])[];
  /** Stopp-Index, der erster Halt bleiben muss (z. B. das Ziel, zu dem er schon fährt). */
  readonly pinnedFirst?: number;
}

/** Ergebnis: Besuchsreihenfolge als Stopp-Indizes 1..n und die Gesamtfahrzeit. */
export interface TourResult {
  readonly order: number[];
  readonly totalS: number;
}

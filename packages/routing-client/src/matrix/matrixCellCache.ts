/** Eine Zelle der Matrix: Fahrzeit und Strecke von einem Punkt zu einem anderen. */
export interface MatrixCell {
  readonly timeS: number;
  readonly distanceM: number;
}

/** Zwischenspeicher für einzelne Zellen. Schlüssel enthält Modus und gerundete Koordinaten beider Punkte. */
export interface MatrixCellCache {
  get(key: string): MatrixCell | undefined;
  set(key: string, cell: MatrixCell): void;
}

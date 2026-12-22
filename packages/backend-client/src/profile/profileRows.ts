/** Wo der Tag eines Technikers beginnt (profiles.start_from). */
export type StartFrom = "zuhause" | "firma";

/** Adress-Spalten von `profiles`. Die Zuhause-Adresse sehen nur der Techniker selbst und die Verwaltung. */
export interface ProfileAddressRow {
  readonly home_address: string | null;
  readonly home_lat: number | null;
  readonly home_lng: number | null;
  readonly start_from: StartFrom;
  /** Firma oder Filiale des Technikers. null = erste Filiale der Firma (Hauptadresse). */
  readonly branch_id: string | null;
}

/** Eine Filiale. Die erste (nach `created_at`) ist die Hauptadresse der Firma. */
export interface BranchRow {
  readonly id: string;
  readonly name: string;
  readonly address: string;
  readonly lat: number;
  readonly lng: number;
  readonly created_at: string;
}

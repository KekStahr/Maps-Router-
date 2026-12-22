/** Wo der Tag eines Technikers beginnt (profiles.start_from). */
export type StartFrom = "zuhause" | "firma";

/** Wo der Tag endet (profiles.end_from). */
export type EndFrom = "zuhause" | "firma";

/** Symbol einer Filiale auf der Karte (branches.icon). */
export type BranchIcon = "haus" | "werkstatt" | "lager" | "buero";

/** Adress-Spalten von `profiles`. Die Zuhause-Adresse sehen nur der Techniker selbst und die Verwaltung. */
export interface ProfileAddressRow {
  readonly home_address: string | null;
  readonly home_lat: number | null;
  readonly home_lng: number | null;
  readonly start_from: StartFrom;
  /** Firma oder Filiale des Technikers. null = erste Filiale der Firma (Hauptadresse). */
  readonly branch_id: string | null;
  /** Eigene Pause in Minuten, null = Firmenvorgabe. */
  readonly break_minutes: number | null;
  /** Eigene Einsatzdauer in Minuten, null = Firmenvorgabe. */
  readonly service_minutes: number | null;
  /** Wo der Tag endet: zu Hause oder in der Firma/Filiale. */
  readonly end_from: EndFrom;
  /** Filiale, in der der Tag endet. null = erste Filiale der Firma. */
  readonly end_branch_id: string | null;
}

/** Eine Filiale. Die erste (nach `created_at`) ist die Hauptadresse der Firma. */
export interface BranchRow {
  readonly id: string;
  readonly name: string;
  readonly address: string;
  readonly lat: number;
  readonly lng: number;
  readonly created_at: string;
  /** Tochterunternehmen o.ä., optional (max. 100 Zeichen). */
  readonly company_label: string | null;
  readonly icon: BranchIcon;
  /** Kleines Logo als Data-URL (max. ca. 50 KB), null = Symbol verwenden. */
  readonly logo: string | null;
  /** Telefon der Filiale (max. 40 Zeichen), für den Anruf-Knopf der Techniker. */
  readonly phone: string | null;
}

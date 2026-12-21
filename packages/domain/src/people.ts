/** Rollen im Betrieb. Bestimmen, wer was sehen darf (siehe docs/ARCHITECTURE.md). */
export type Role = "verwaltung" | "techniker";

export interface Employee {
  readonly id: string;
  readonly displayName: string;
  readonly role: Role;
}

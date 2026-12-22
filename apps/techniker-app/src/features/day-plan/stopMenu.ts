import { errorText } from "../../ui/errorText";
import { telUrl } from "../stops/text";

export type UnreachableChoice = "spaeter" | "ueberspringen";

/** Nummer der Zentrale: eigene Filiale, sonst Büro (companies.office_phone, früher companies.phone). */
export function centralPhone(branchPhone: string | null | undefined, officePhone: string | null | undefined, companyPhone?: string | null): string | null {
  return [branchPhone, officePhone, companyPhone].find((p) => telUrl(p)) ?? null;
}

export interface MenuState {
  /** `tel:`-Adressen; fehlt die Nummer, ist der Eintrag grau. */
  readonly customer: string | undefined;
  readonly central: string | undefined;
}

export const menuState = (customerPhone: string | undefined, central: string | null): MenuState => ({
  customer: telUrl(customerPhone),
  central: telUrl(central),
});

/** Was der Techniker nach "Kunde nicht erreichbar" selbst darf (legt das Büro fest). */
export function unreachableChoices(rules: { readonly mayRetry: boolean; readonly maySkip: boolean }): UnreachableChoice[] {
  return [...(rules.mayRetry ? (["spaeter"] as const) : []), ...(rules.maySkip ? (["ueberspringen"] as const) : [])];
}

/** Bei 42501 sagt die Datenbank, dass das Büro es nicht freigegeben hat. */
export function unreachableErrorText(error: unknown): string {
  const code = (error as { code?: unknown } | null)?.code;
  return code === "42501" ? "Das hat die Verwaltung nicht freigegeben." : errorText(error);
}

// Reine Entscheidungen der Einladung (ohne Deno/Netz), damit sie testbar sind.

/** Ein Konto, das vor weniger als so vielen Sekunden angelegt wurde, hat dieser Aufruf angelegt. */
const FRESH_SECONDS = 30;

/** Gleiche Antwort für "bestätigt" und "eingeladen, aber noch offen": die Adresse wird nicht verraten. */
export const TAKEN_MESSAGE = "Diese E-Mail-Adresse ist schon vergeben.";

/** Hat dieser Aufruf das Konto gerade angelegt? Nur dann darf er es bei einem Fehler wieder löschen. */
export function createdByThisCall(createdAt: string | undefined, nowMs: number): boolean {
  const created = createdAt === undefined ? NaN : Date.parse(createdAt);
  return Number.isFinite(created) && nowMs - created >= -5_000 && nowMs - created < FRESH_SECONDS * 1000;
}

/**
 * Was passiert nach `generateLink`? Gehört das Konto schon zu einem Profil (irgendeine Firma), wird abgelehnt
 * und nichts angefasst. Sonst weitermachen; zurückgerollt wird nur ein Konto, das dieser Aufruf angelegt hat.
 */
export function decideInvite(input: { profileExists: boolean; createdAt: string | undefined; nowMs: number }): {
  action: "reject" | "proceed";
  rollbackOnFailure: boolean;
} {
  if (input.profileExists) return { action: "reject", rollbackOnFailure: false };
  return { action: "proceed", rollbackOnFailure: createdByThisCall(input.createdAt, input.nowMs) };
}

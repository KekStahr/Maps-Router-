import type { SpeedCameraKind } from "@maps/backend-client";
import type { LatLng } from "@maps/domain";

export interface ReportDraft {
  readonly kind: SpeedCameraKind | null;
  readonly spot: LatLng | null;
}

export const EMPTY_REPORT: ReportDraft = { kind: null, spot: null };

/** Gemeldet wird nur im Stand: über so viel km/h ist der Knopf aus (die Zahl wird nie angezeigt). */
export const STILL_MAX_KMH = 10;

export const isStill = (speedMps: number | undefined): boolean => speedMps === undefined || speedMps * 3.6 <= STILL_MAX_KMH;

export const canReport = (draft: ReportDraft, speedMps: number | undefined, busy: boolean): boolean =>
  !busy && draft.kind !== null && draft.spot !== null && isStill(speedMps);

/** Deutsche Meldung zu einem Fehler beim Melden oder Löschen. */
export function reportErrorText(error: unknown): string {
  const code = (error as { code?: string } | null)?.code;
  const message = String((error as { message?: string } | null)?.message ?? "");
  if (code === "42501") return "Blitzer melden ist von deinem Büro nicht freigegeben.";
  if (code === "PT429") return "Du hast heute schon sehr viele Blitzer gemeldet. Versuche es morgen wieder.";
  if (code === "PT409") return "Dieser Blitzer ist schon gemeldet.";
  if (/network|fetch|offline|timeout/i.test(message) || message === "") return "Keine Verbindung. Bitte prüfe das Internet und versuche es noch einmal.";
  return "Das hat nicht geklappt. Bitte versuche es noch einmal.";
}

import { durations } from "@maps/design-tokens";

export const LOADING_LINES = [
  "Kabel werden sortiert…",
  "Sicherungen werden geprüft…",
  "Kürzeste Strecke wird verlegt…",
] as const;

/** Der Gratis-Server auf Render schläft nach Leerlauf und braucht bis zu einer Minute zum Aufwachen. */
export const WAKE_HINT_AFTER_MS = 10_000;
export const WAKE_HINT = "Der Server wacht gerade auf. Das kann bis zu einer Minute dauern.";

export function loadingLine(elapsedMs: number): { text: string; showWakeHint: boolean } {
  const index = Math.floor(elapsedMs / durations.loadingMessage) % LOADING_LINES.length;
  return { text: LOADING_LINES[index] ?? LOADING_LINES[0], showWakeHint: elapsedMs >= WAKE_HINT_AFTER_MS };
}

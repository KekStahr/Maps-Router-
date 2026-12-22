/** Eine Position gilt als aktuell, wenn sie höchstens 2 Minuten alt ist. */
export const RECENT_MS = 2 * 60 * 1000;

export function isRecent(updatedAt: string | undefined, now: number): boolean {
  if (updatedAt === undefined) return false;
  const time = Date.parse(updatedAt);
  return !Number.isNaN(time) && now - time <= RECENT_MS;
}

/** So lange ohne neue Position gilt das GPS als verloren. */
export const GPS_LOST_AFTER_MS = 10_000;

export const isGpsLost = (nowMs: number, lastFixAt: number | undefined): boolean =>
  lastFixAt === undefined || nowMs - lastFixAt > GPS_LOST_AFTER_MS;

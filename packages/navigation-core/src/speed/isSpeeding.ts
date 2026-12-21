export type SpeedingLevel = "none" | "minor" | "major";

/** Schwellen nach Google: ab +10 km/h roter Text, ab +20 km/h roter Hintergrund. */
export const MINOR_SPEEDING_KMH = 10;
export const MAJOR_SPEEDING_KMH = 20;

/** Wie stark ist man zu schnell? Ohne bekanntes Limit (`null`/`undefined`) nie. */
export function isSpeeding(currentKmh: number, limitKmh: number | null | undefined): SpeedingLevel {
  if (limitKmh === null || limitKmh === undefined || !Number.isFinite(currentKmh)) return "none";
  const over = currentKmh - limitKmh;
  if (over >= MAJOR_SPEEDING_KMH) return "major";
  if (over >= MINOR_SPEEDING_KMH) return "minor";
  return "none";
}

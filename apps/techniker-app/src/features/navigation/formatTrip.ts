/** Ankunftszeit in Ortszeit des Handys, z. B. "14:35". */
export function formatArrival(nowMs: number, remainingS: number): string {
  const at = new Date(nowMs + Math.max(0, remainingS) * 1000);
  const two = (n: number) => String(n).padStart(2, "0");
  return `${two(at.getHours())}:${two(at.getMinutes())}`;
}

/** Restzeit: "12 Min" oder "1 Std 5 Min". Mindestens "1 Min". */
export function formatRemainingTime(remainingS: number): string {
  const minutes = Math.max(1, Math.round(remainingS / 60));
  if (minutes < 60) return `${minutes} Min`;
  return `${Math.floor(minutes / 60)} Std ${minutes % 60} Min`;
}

/** Entfernung fürs Banner und die Restanzeige: "80 m", "450 m", "1,5 km", "12 km". */
export function formatDistance(meters: number): string {
  const m = Math.max(0, meters);
  if (m < 100) return `${Math.round(m / 10) * 10} m`;
  if (m < 1000) return `${Math.round(m / 50) * 50} m`;
  const km = m / 1000;
  return km < 10 ? `${km.toFixed(1).replace(".", ",")} km` : `${Math.round(km)} km`;
}

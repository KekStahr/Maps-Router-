/** Ab dieser Luftlinie zum Ziel zoomt die Karte näher heran. */
export const FOCUS_ENTER_M = 150;
/** Erst weiter weg zoomt sie wieder heraus (kein Hin und Her an der Grenze). */
export const FOCUS_EXIT_M = 190;

export const FOCUS_ZOOM = 18;
export const FOCUS_PITCH = 30;

/** Soll die Karte auf das Ziel-Gebäude zoomen? `prev`: bisheriger Zustand; ohne bekannte Entfernung bleibt er. */
export function nextFocus(prev: boolean, distanceM: number | undefined): boolean {
  if (distanceM === undefined || !Number.isFinite(distanceM)) return prev;
  return prev ? distanceM <= FOCUS_EXIT_M : distanceM <= FOCUS_ENTER_M;
}

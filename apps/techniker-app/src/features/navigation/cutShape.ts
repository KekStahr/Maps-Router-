import type { LatLng } from "@maps/domain";

/** Noch nicht gefahrener Teil der Linie: ab dem eingerasteten Punkt. Der gefahrene Teil verschwindet. */
export function remainingShape(
  shape: readonly LatLng[],
  snap: { readonly segmentIndex: number; readonly point: LatLng },
): LatLng[] {
  if (shape.length < 2) return [...shape];
  return [snap.point, ...shape.slice(snap.segmentIndex + 1)];
}

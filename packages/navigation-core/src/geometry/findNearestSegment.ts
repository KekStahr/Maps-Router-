import type { LatLng } from "@maps/domain";
import { bearingDegrees } from "./bearingDegrees";
import { projectOntoSegment } from "./projectOntoSegment";
import type { ShapeSnap } from "./snapToShape";

/** Unterschiede kleiner als das gelten als gleich weit weg (Rundungsrauschen). */
const TIE_M = 0.01;

function tieRank(index: number, hint: number | null): number {
  if (hint === null) return index;
  return index >= hint ? index - hint : 100_000 + (hint - index);
}

/**
 * Nächster Abschnitt unter den Abschnitten `from` bis `to` (einschließlich).
 * Bei Gleichstand gewinnt ohne `hint` der frühere Abschnitt; mit `hint` der Abschnitt,
 * der am nächsten vor oder auf dem Hinweis liegt (Hinweise davor zählen als weiter weg).
 * So bleibt man auf Hin-und-zurück-Strecken auf der richtigen Fahrt.
 */
export function findNearestSegment(
  p: LatLng,
  shape: readonly LatLng[],
  cum: readonly number[],
  from: number,
  to: number,
  hint: number | null,
): ShapeSnap | null {
  let best: ShapeSnap | null = null;
  const last = Math.min(to, shape.length - 2);
  for (let i = Math.max(0, from); i <= last; i++) {
    const a = shape[i]!;
    const b = shape[i + 1]!;
    const proj = projectOntoSegment(p, a, b);
    if (best) {
      const diff = proj.distanceM - best.distanceFromLineM;
      const better = Math.abs(diff) <= TIE_M ? tieRank(i, hint) < tieRank(best.segmentIndex, hint) : diff < 0;
      if (!better) continue;
    }
    const segLen = (cum[i + 1] ?? 0) - (cum[i] ?? 0);
    best = {
      segmentIndex: i,
      fraction: proj.fraction,
      point: proj.point,
      distanceFromLineM: proj.distanceM,
      distanceAlongM: (cum[i] ?? 0) + proj.fraction * segLen,
      totalLengthM: cum[cum.length - 1] ?? 0,
      segmentBearingDeg: segLen > 0 ? bearingDegrees(a, b) : null,
    };
  }
  return best;
}

import type { LatLng } from "@maps/domain";
import { cumulativeShapeDistances } from "./cumulativeShapeDistances";
import { findNearestSegment } from "./findNearestSegment";
import { projectOntoSegment } from "./projectOntoSegment";

export interface ShapeSnap {
  /** Index des Punkts, an dem der Abschnitt beginnt, auf dem wir kleben. */
  readonly segmentIndex: number;
  /** Position im Abschnitt, 0 bis 1. */
  readonly fraction: number;
  /** Eingerasteter Punkt auf der Linie. */
  readonly point: LatLng;
  /** Abstand von der Linie in Metern. */
  readonly distanceFromLineM: number;
  /** Gefahrene Strecke vom Linienanfang bis zum eingerasteten Punkt. */
  readonly distanceAlongM: number;
  /** Gesamtlänge der Linie. */
  readonly totalLengthM: number;
  /** Richtung des Abschnitts in Grad, `null` bei Abschnitt der Länge 0 oder einzelnem Punkt. */
  readonly segmentBearingDeg: number | null;
}

/** Wie weit (Meter entlang der Linie) wir ab dem Hinweis nach vorn suchen. */
export const SNAP_WINDOW_AHEAD_M = 500;
/** Wie viele Abschnitte wir hinter den Hinweis zurückschauen (GPS-Rauschen). */
export const SNAP_WINDOW_BACK_SEGMENTS = 2;
/** Ist der beste Treffer im Fenster weiter weg, suchen wir doch auf der ganzen Linie. */
export const SNAP_GLOBAL_FALLBACK_M = 50;

/**
 * Rastet eine Position auf den nächsten Punkt der Linie ein.
 * Mit `hintSegmentIndex` (zuletzt eingerasteter Abschnitt) wird zuerst nur im Fenster
 * davor und dahinter gesucht, damit Routen, die dieselbe Straße zweimal befahren
 * (Sackgasse hin und zurück, Wenden), nicht zurückspringen.
 * Leere Linie: `null`. Ein einzelner Punkt: Abstand zu diesem Punkt, Strecke 0.
 */
export function snapToShape(
  p: LatLng,
  shape: readonly LatLng[],
  hintSegmentIndex?: number,
): ShapeSnap | null {
  const first = shape[0];
  if (!first) return null;
  if (shape.length === 1) {
    return { segmentIndex: 0, fraction: 0, point: first,
      distanceFromLineM: projectOntoSegment(p, first, first).distanceM,
      distanceAlongM: 0, totalLengthM: 0, segmentBearingDeg: null };
  }
  const cum = cumulativeShapeDistances(shape);
  const lastSegment = shape.length - 2;

  if (hintSegmentIndex !== undefined) {
    const hint = Math.min(Math.max(0, hintSegmentIndex), lastSegment);
    const from = Math.max(0, hint - SNAP_WINDOW_BACK_SEGMENTS);
    let to = hint;
    while (to < lastSegment && (cum[to + 1] ?? 0) - (cum[hint] ?? 0) <= SNAP_WINDOW_AHEAD_M) to++;
    const windowed = findNearestSegment(p, shape, cum, from, to, hint);
    if (windowed && windowed.distanceFromLineM <= SNAP_GLOBAL_FALLBACK_M) {
      // Am Ende eines Abschnitts gehört der Punkt schon zum nächsten (Wendepunkt: Rückfahrt).
      const atEnd = windowed.fraction >= 0.9999 && windowed.segmentIndex < lastSegment;
      return atEnd
        ? findNearestSegment(p, shape, cum, windowed.segmentIndex + 1, windowed.segmentIndex + 1, null)
        : windowed;
    }
  }
  return findNearestSegment(p, shape, cum, 0, lastSegment, null);
}

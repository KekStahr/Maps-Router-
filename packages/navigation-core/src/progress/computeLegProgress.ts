import type { GpsFix, Maneuver, RouteLeg } from "@maps/domain";
import { cumulativeShapeDistances } from "../geometry/cumulativeShapeDistances";
import { snapToShape, type ShapeSnap } from "../geometry/snapToShape";

/** Wie weit hinter dem Manöver wir es noch als "kommend" zählen (GPS-Rauschen). */
const PASSED_TOLERANCE_M = 5;

/** Wird nie als "nächstes Manöver" gemeldet: Start, und Kreisverkehr-Ausgang (die Kreisverkehr-Ansage nennt die Ausfahrt schon). */
const SILENT_KINDS: ReadonlySet<string> = new Set(["start", "kreisverkehr-verlassen"]);

export interface NextManeuver {
  readonly maneuver: Maneuver;
  /** Position in `leg.maneuvers`. Dient als stabile Kennung für Ansagen. */
  readonly index: number;
  readonly distanceM: number;
}

export interface LegProgress {
  readonly snap: ShapeSnap;
  readonly traveledM: number;
  readonly remainingM: number;
  /** Restzeit: Fahrzeit des Abschnitts, anteilig nach Reststrecke. */
  readonly remainingDurationS: number;
  /** `null`, wenn kein Manöver mehr vor uns liegt. */
  readonly next: NextManeuver | null;
}

function findNextManeuver(leg: RouteLeg, alongM: number): NextManeuver | null {
  const cum = cumulativeShapeDistances(leg.shape);
  for (let index = 0; index < leg.maneuvers.length; index++) {
    const maneuver = leg.maneuvers[index]!;
    if (SILENT_KINDS.has(maneuver.kind)) continue;
    const at = cum[maneuver.shapeIndex];
    if (at === undefined) continue;
    if (at >= alongM - PASSED_TOLERANCE_M) {
      return { maneuver, index, distanceM: Math.max(0, at - alongM) };
    }
  }
  return null;
}

/**
 * Fortschritt auf einem Abschnitt: gefahren, Rest, Restzeit, nächstes Manöver.
 * `hintSegmentIndex` = zuletzt eingerasteter Abschnitt (`progress.snap.segmentIndex`) aus der
 * vorigen Position; verhindert Zurückspringen bei Hin-und-zurück-Strecken.
 * Gibt `null` zurück, wenn der Abschnitt keine Linie hat (leere `shape`).
 */
export function computeLegProgress(
  fix: GpsFix,
  leg: RouteLeg,
  hintSegmentIndex?: number,
): LegProgress | null {
  const snap = snapToShape(fix, leg.shape, hintSegmentIndex);
  if (!snap) return null;
  const remainingM = Math.max(0, snap.totalLengthM - snap.distanceAlongM);
  const share = snap.totalLengthM > 0 ? remainingM / snap.totalLengthM : 0;
  return {
    snap,
    traveledM: snap.distanceAlongM,
    remainingM,
    remainingDurationS: leg.durationS * share,
    next: findNextManeuver(leg, snap.distanceAlongM),
  };
}

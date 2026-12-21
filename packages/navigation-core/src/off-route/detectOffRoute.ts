import type { GpsFix } from "@maps/domain";
import { angleDifferenceDegrees } from "../geometry/bearingDegrees";
import type { ShapeSnap } from "../geometry/snapToShape";

export interface OffRouteConfig {
  /** Mindestabstand von der Linie, ab dem wir misstrauisch werden. */
  readonly minDistanceM: number;
  /** Abstand muss größer sein als dieser Faktor mal GPS-Genauigkeit. */
  readonly accuracyFactor: number;
  /** So viele Positionen hintereinander müssen schlecht sein. */
  readonly requiredFixes: number;
  /** Ab dieser Geschwindigkeit (m/s) zählt die Fahrtrichtung. */
  readonly minSpeedForHeadingMps: number;
  /** Ab diesem Winkel zur Route fährt man "entgegen". */
  readonly oppositeHeadingDeg: number;
  /** Positionen mit schlechterer Genauigkeit (m) werden ignoriert. */
  readonly maxUsableAccuracyM: number;
}

export const DEFAULT_OFF_ROUTE_CONFIG: OffRouteConfig = {
  minDistanceM: 30,
  accuracyFactor: 2,
  requiredFixes: 3,
  minSpeedForHeadingMps: 3,
  oppositeHeadingDeg: 120,
  maxUsableAccuracyM: 100,
};

export interface OffRouteState {
  readonly farFixes: number;
  readonly oppositeFixes: number;
  readonly isOffRoute: boolean;
}

export const INITIAL_OFF_ROUTE_STATE: OffRouteState = { farFixes: 0, oppositeFixes: 0, isOffRoute: false };

/**
 * Zustandsmaschine als reine Funktion: alter Zustand + neue Position → neuer Zustand.
 * Abseits der Route = N Positionen in Folge zu weit von der Linie
 * ODER N Positionen in Folge mit Fahrtrichtung gegen die Route (nur bei Tempo).
 * Sobald eine Position wieder gut ist, zählt der jeweilige Zähler von vorn.
 */
export function detectOffRoute(
  state: OffRouteState,
  fix: GpsFix,
  snap: ShapeSnap,
  config: OffRouteConfig = DEFAULT_OFF_ROUTE_CONFIG,
): OffRouteState {
  const accuracy = fix.accuracyM ?? 0;
  if (accuracy > config.maxUsableAccuracyM) return state;

  const threshold = Math.max(config.minDistanceM, config.accuracyFactor * accuracy);
  const far = snap.distanceFromLineM > threshold;

  const heading = fix.headingDeg;
  const bearing = snap.segmentBearingDeg;
  const opposite =
    heading !== undefined &&
    bearing !== null &&
    (fix.speedMps ?? 0) >= config.minSpeedForHeadingMps &&
    angleDifferenceDegrees(heading, bearing) >= config.oppositeHeadingDeg;

  const farFixes = far ? state.farFixes + 1 : 0;
  const oppositeFixes = opposite ? state.oppositeFixes + 1 : 0;
  return {
    farFixes,
    oppositeFixes,
    isOffRoute: farFixes >= config.requiredFixes || oppositeFixes >= config.requiredFixes,
  };
}

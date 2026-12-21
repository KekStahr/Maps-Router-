import type { RouteLeg } from "@maps/domain";

/**
 * Tempolimit an einem Punkt der Linie (`shapeIndex`).
 * - Zahl: km/h
 * - `null`: keine Begrenzung (Autobahn)
 * - `undefined`: unbekannt (kein Abschnitt trifft zu oder Limit fehlt)
 * Beginnt an einem Index ein neuer Abschnitt, gilt dieser (der spätere gewinnt).
 */
export function speedLimitAt(leg: RouteLeg, shapeIndex: number): number | null | undefined {
  let result: number | null | undefined;
  for (const span of leg.speedLimits) {
    if (shapeIndex >= span.fromIndex && shapeIndex <= span.toIndex) result = span.kmh;
  }
  return result;
}

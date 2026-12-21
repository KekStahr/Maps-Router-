/** Startwerte nach OsmAnd (siehe docs/research/navigation-ux.md), später per Test auf der Straße feintunen. */
export const ANNOUNCEMENT_THRESHOLDS = {
  /** "Vorbereitung" ca. so viele Sekunden vorher, aber nur wenn das Manöver weiter weg ist als `prepareMinDistanceM`. */
  prepareSeconds: 115,
  prepareMinDistanceM: 1000,
  /** "In X Metern" ca. so viele Sekunden vorher. */
  distanceSeconds: 22,
  /** "Jetzt" bei höchstens so viel Abstand ODER so viel Restzeit. */
  nowDistanceM: 80,
  nowSeconds: 6,
  /** Wenn die Geschwindigkeit unbekannt ist, rechnen wir mit ca. 36 km/h. */
  fallbackSpeedMps: 10,
  /** Unter diesem Tempo (m/s) gelten nur Distanz-Schwellen, keine Zeit-Schwellen. */
  standstillMps: 0.5,
} as const;

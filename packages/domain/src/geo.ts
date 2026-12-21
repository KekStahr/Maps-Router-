/** Ein Punkt auf der Erde. Immer [Länge, Breite] vermeiden: wir benennen die Felder. */
export interface LatLng {
  readonly lat: number;
  readonly lng: number;
}

/** Live-Position vom Handy-GPS. */
export interface GpsFix extends LatLng {
  /** Fahrtrichtung in Grad (0 = Norden), falls bekannt. */
  readonly headingDeg?: number;
  /** Geschwindigkeit in m/s, falls bekannt. */
  readonly speedMps?: number;
  /** Genauigkeit in Metern. */
  readonly accuracyM?: number;
  /** Zeitpunkt in ms seit 1970. */
  readonly timestamp: number;
}

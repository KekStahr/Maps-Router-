/** Ausschnitt der Valhalla-Antworten: nur die Felder, die wir lesen. */

export interface ValhallaManeuver {
  readonly type: number;
  readonly instruction: string;
  readonly street_names?: readonly string[];
  readonly begin_shape_index: number;
  readonly roundabout_exit_count?: number;
}

export interface ValhallaLeg {
  /** Polyline mit 6 Nachkommastellen. */
  readonly shape: string;
  readonly maneuvers: readonly ValhallaManeuver[];
  /** length in km (units: "kilometers"), time in Sekunden. */
  readonly summary: { readonly length: number; readonly time: number };
}

export interface ValhallaRouteResponse {
  readonly trip: { readonly legs: readonly ValhallaLeg[] };
}

export interface ValhallaTraceEdge {
  readonly begin_shape_index: number;
  readonly end_shape_index: number;
  /** 0 = unbekannt, "unlimited" = keine Begrenzung. */
  readonly speed_limit?: number | "unlimited";
}

export interface ValhallaTraceAttributesResponse {
  readonly edges: readonly ValhallaTraceEdge[];
}

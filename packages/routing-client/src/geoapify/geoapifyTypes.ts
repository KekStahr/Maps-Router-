/** Ausschnitt eines Geoapify-Treffers (format=json). */
export interface GeoapifyResult {
  readonly lat: number;
  readonly lon: number;
  readonly name?: string;
  readonly street?: string;
  readonly housenumber?: string;
  readonly postcode?: string;
  readonly city?: string;
  readonly suburb?: string;
  readonly district?: string;
  /** Fertig formatierte Adresse von Geoapify, nur Notlösung. */
  readonly formatted?: string;
}

export interface GeoapifyResponse {
  readonly results: readonly GeoapifyResult[];
}

/** Routing API, format=json (details=instruction_details,route_details,polyline6). */
export interface GeoapifyStep {
  readonly from_index: number;
  readonly to_index: number;
  readonly speed_limit?: number;
  readonly instruction?: {
    readonly text: string;
    readonly type?: string;
    readonly streets?: readonly string[];
    readonly roundabout_exit?: number;
  };
}

export interface GeoapifyLeg {
  readonly distance: number;
  readonly time: number;
  /** Geometrie des Teilstücks, Polyline mit 6 Nachkommastellen. */
  readonly polyline6: string;
  readonly steps: readonly GeoapifyStep[];
}

export interface GeoapifyRoutingResponse {
  readonly results: readonly { readonly legs: readonly GeoapifyLeg[] }[];
}

/** Route Matrix API. */
export interface GeoapifyMatrixResponse {
  readonly sources_to_targets: readonly (readonly {
    readonly distance: number;
    readonly time: number;
    readonly source_index: number;
    readonly target_index: number;
  }[])[];
}

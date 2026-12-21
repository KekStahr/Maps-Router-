/** Ausschnitt eines Photon-Treffers (GeoJSON-Feature). */
export interface PhotonFeature {
  readonly geometry: { readonly type: string; readonly coordinates: readonly number[] };
  readonly properties: {
    readonly name?: string;
    readonly street?: string;
    readonly housenumber?: string;
    readonly postcode?: string;
    readonly city?: string;
    readonly locality?: string;
    readonly district?: string;
  };
}

export interface PhotonResponse {
  readonly features: readonly PhotonFeature[];
}

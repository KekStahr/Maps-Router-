import type { LatLng, Route } from "@maps/domain";
import type { Feature, FeatureCollection, LineString } from "geojson";

const line = (shape: readonly LatLng[]): Feature<LineString> => ({
  type: "Feature",
  properties: {},
  geometry: { type: "LineString", coordinates: shape.map((p) => [p.lng, p.lat]) },
});

/** Erster Abschnitt = aktuell (dick), alle weiteren = später (blass). */
export function routeGeoJson(route: Route | undefined): {
  current: FeatureCollection<LineString>;
  upcoming: FeatureCollection<LineString>;
} {
  const [first, ...rest] = route?.legs ?? [];
  return {
    current: { type: "FeatureCollection", features: first ? [line(first.shape)] : [] },
    upcoming: { type: "FeatureCollection", features: rest.map((leg) => line(leg.shape)) },
  };
}

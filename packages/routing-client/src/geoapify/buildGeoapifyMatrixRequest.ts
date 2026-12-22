import type { LatLng } from "@maps/domain";

/** Body für Geoapify `POST /v1/routematrix`. Koordinaten [lon, lat]. */
export function buildGeoapifyMatrixRequest(sources: readonly LatLng[], targets: readonly LatLng[]) {
  const location = (p: LatLng) => ({ location: [p.lng, p.lat] });
  return { mode: "drive", sources: sources.map(location), targets: targets.map(location) };
}

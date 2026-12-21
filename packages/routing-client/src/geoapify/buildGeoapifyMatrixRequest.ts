import type { LatLng } from "@maps/domain";

/** Body für Geoapify `POST /v1/routematrix`: jeder Punkt ist Quelle und Ziel. Koordinaten [lon, lat]. */
export function buildGeoapifyMatrixRequest(points: readonly LatLng[]) {
  const locations = points.map((p) => ({ location: [p.lng, p.lat] }));
  return { mode: "drive", sources: locations, targets: locations };
}

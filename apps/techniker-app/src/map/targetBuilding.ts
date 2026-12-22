import type { LatLng } from "@maps/domain";

type Position = readonly number[];
type Ring = readonly Position[];
type Polygons = readonly (readonly Ring[])[];

/** Alle Polygone eines GeoJSON-Eintrags (Polygon oder MultiPolygon). */
function polygonsOf(feature: GeoJSON.Feature): Polygons {
  const g = feature.geometry;
  if (g?.type === "Polygon") return [g.coordinates];
  if (g?.type === "MultiPolygon") return g.coordinates;
  return [];
}

function inRing(ring: Ring, lng: number, lat: number): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i] as [number, number];
    const [xj, yj] = ring[j] as [number, number];
    if (yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function centroid(feature: GeoJSON.Feature): LatLng | undefined {
  const points = polygonsOf(feature).flatMap((p) => p[0] ?? []);
  if (points.length === 0) return undefined;
  return { lng: points.reduce((s, p) => s + p[0]!, 0) / points.length, lat: points.reduce((s, p) => s + p[1]!, 0) / points.length };
}

/**
 * Das Gebäude zum Ziel: das Polygon, das den Punkt enthält; sonst das mit der nächsten Mitte
 * (aber nur bis `maxDistanceDeg`, sonst `null` und die Karte zeigt einen Ring). Fliesen schneiden Gebäude manchmal an: das ist egal.
 */
export function pickBuilding(features: readonly GeoJSON.Feature[], target: LatLng, maxDistanceDeg = 0.0006): GeoJSON.Feature | null {
  const polys = features.filter((f) => polygonsOf(f).length > 0);
  const containing = polys.find((f) => polygonsOf(f).some((p) => p[0] && inRing(p[0], target.lng, target.lat) && !p.slice(1).some((hole) => inRing(hole, target.lng, target.lat))));
  if (containing) return containing;
  let best: GeoJSON.Feature | null = null;
  let bestD = maxDistanceDeg;
  for (const f of polys) {
    const c = centroid(f);
    if (!c) continue;
    const d = Math.hypot(c.lng - target.lng, c.lat - target.lat);
    if (d <= bestD) {
      best = f;
      bestD = d;
    }
  }
  return best;
}

/** Ebenen des Kartenstils, die Gebäude zeichnen (OpenMapTiles: source-layer "building"). */
export function buildingLayerIds(style: { readonly layers: readonly { readonly id: string; readonly "source-layer"?: string }[] } | undefined): string[] {
  return (style?.layers ?? []).filter((l) => l["source-layer"] === "building").map((l) => l.id);
}

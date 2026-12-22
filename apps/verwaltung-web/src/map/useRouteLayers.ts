import { routeStyle } from "@maps/design-tokens";
import type { Route } from "@maps/domain";
import type { FeatureCollection } from "geojson";
import type { GeoJSONSource, Map as MapLibreMap } from "maplibre-gl";
import { useEffect } from "react";
import { routeGeoJson } from "./routeGeoJson";

const EMPTY: FeatureCollection = { type: "FeatureCollection", features: [] };
const line = (id: string, source: string, style: { color: string; width: number; opacity: number }) => ({
  id,
  source,
  type: "line" as const,
  layout: { "line-join": "round" as const, "line-cap": "round" as const },
  paint: { "line-color": style.color, "line-width": style.width, "line-opacity": style.opacity },
});

function addLayers(map: MapLibreMap) {
  map.addSource("route-upcoming", { type: "geojson", data: EMPTY });
  map.addSource("route-current", { type: "geojson", data: EMPTY });
  // Reihenfolge unten nach oben: später, dunkle Kontur, aktueller Abschnitt.
  map.addLayer(line("route-upcoming", "route-upcoming", routeStyle.upcoming));
  map.addLayer(line("route-current-casing", "route-current", routeStyle.currentCasing));
  map.addLayer(line("route-current", "route-current", routeStyle.current));
}

/** Zeichnet die Route der gewählten Person. Werte kommen unverändert aus design-tokens. */
export function useRouteLayers(map: MapLibreMap | undefined, styleReady: boolean, route: Route | undefined) {
  useEffect(() => {
    if (!map || !styleReady) return;
    if (!map.getSource("route-current")) addLayers(map);
    const { current, upcoming } = routeGeoJson(route);
    (map.getSource("route-current") as GeoJSONSource).setData(current);
    (map.getSource("route-upcoming") as GeoJSONSource).setData(upcoming);
  }, [map, styleReady, route]);
}

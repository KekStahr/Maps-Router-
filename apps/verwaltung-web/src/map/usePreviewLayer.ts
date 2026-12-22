import type { LatLng } from "@maps/domain";
import type { FeatureCollection, LineString } from "geojson";
import { LngLatBounds, Marker, type GeoJSONSource, type Map as MapLibreMap } from "maplibre-gl";
import { useEffect } from "react";

/** Vorschau einer geplanten Tour: eine Farbe pro Techniker. */
export interface PreviewTour {
  readonly id: string;
  readonly color: string;
  readonly line: readonly LatLng[];
  readonly stops: readonly (LatLng & { readonly label: string })[];
}

const SOURCE = "preview-tours";

/** Farbige Linien und nummerierte Kreise der Verteilung. */
export function usePreviewLayer(map: MapLibreMap | undefined, styleReady: boolean, tours: readonly PreviewTour[]) {
  useEffect(() => {
    if (!map || !styleReady) return;
    if (!map.getSource(SOURCE)) {
      map.addSource(SOURCE, { type: "geojson", data: { type: "FeatureCollection", features: [] } });
      map.addLayer({
        id: SOURCE,
        source: SOURCE,
        type: "line",
        layout: { "line-join": "round", "line-cap": "round" },
        paint: { "line-color": ["get", "color"], "line-width": 4, "line-opacity": 0.85 },
      });
    }
    const data: FeatureCollection<LineString> = {
      type: "FeatureCollection",
      features: tours.map((t) => ({
        type: "Feature",
        properties: { color: t.color },
        geometry: { type: "LineString", coordinates: t.line.map((p) => [p.lng, p.lat]) },
      })),
    };
    (map.getSource(SOURCE) as GeoJSONSource).setData(data);
    const points = tours.flatMap((t) => t.line);
    if (points.length < 2) return;
    const bounds = new LngLatBounds();
    points.forEach((p) => bounds.extend([p.lng, p.lat]));
    // Links liegt das Menü über der Karte: dort Platz lassen.
    map.fitBounds(bounds, { padding: { top: 60, bottom: 60, right: 60, left: Math.min(660, map.getContainer().clientWidth / 2) }, maxZoom: 14, duration: 400 });
  }, [map, styleReady, tours]);

  useEffect(() => {
    if (!map) return;
    const markers = tours.flatMap((t) =>
      t.stops.map((stop, i) => {
        // Farbe und Klasse vor dem Marker setzen; maplibre ergänzt seine Klassen danach.
        const element = document.createElement("div");
        element.classList.add("map-pin", "is-preview");
        element.style.background = t.color;
        element.textContent = String(i + 1);
        element.setAttribute("role", "img");
        element.setAttribute("aria-label", `Vorschau Stopp ${i + 1}: ${stop.label}`);
        return new Marker({ element, anchor: "center" }).setLngLat([stop.lng, stop.lat]).addTo(map);
      }),
    );
    return () => markers.forEach((m) => m.remove());
  }, [map, tours]);
}

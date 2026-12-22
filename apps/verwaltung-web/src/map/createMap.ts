import { Map as MapLibreMap, NavigationControl, setWorkerUrl, type ExpressionSpecification } from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import "maplibre-gl/dist/maplibre-gl.css";
import { InfoControl } from "./InfoControl";

// maplibre-gl 6 braucht unter Vite die Adresse des gebündelten Workers.
setWorkerUrl(workerUrl);

export const STYLE_URL = "https://tiles.openfreemap.org/styles/liberty";

const GERMAN_LABEL: ExpressionSpecification = ["coalesce", ["get", "name:de"], ["get", "name"]];

/** Beschriftung auf Deutsch, wo es einen deutschen Namen gibt; sonst bleibt der Ortsname. */
function setGermanLabels(map: MapLibreMap): void {
  const apply = () => {
    for (const layer of map.getStyle().layers) {
      // Nur Namen ersetzen: Hausnummern und Straßenschilder haben andere Felder.
      if (layer.type === "symbol" && JSON.stringify(layer.layout?.["text-field"] ?? "").includes("name")) {
        map.setLayoutProperty(layer.id, "text-field", GERMAN_LABEL);
      }
    }
  };
  map.once("load", apply);
}

export function createMap(container: HTMLElement): MapLibreMap {
  const map = new MapLibreMap({
    container,
    style: STYLE_URL,
    center: [10.45, 51.16],
    zoom: 5.5,
    // Die Quellenangabe steckt im eigenen "i" (InfoControl): OpenFreeMap und OpenStreetMap verlangen sie, Geoapify auch.
    attributionControl: false,
  });
  // Unten rechts: zuerst das "i", darüber der Zoom, damit die Panels oben frei bleiben.
  map.addControl(new InfoControl(), "bottom-right");
  map.addControl(new NavigationControl({ showCompass: false }), "bottom-right");
  setGermanLabels(map);
  return map;
}

/** Kamerafahrten entfallen, wenn das System Bewegung reduzieren soll. */
export function animationMs(ms: number): number {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : ms;
}

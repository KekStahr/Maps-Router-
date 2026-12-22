import type { MapRef, StyleSpecification } from "@maplibre/maplibre-react-native";
import type { LatLng } from "@maps/domain";
import { useEffect, useState, type RefObject } from "react";
import { buildingLayerIds, pickBuilding } from "./targetBuilding";

const SETTLE_MS = 900;
const RETRY_MS = 1500;

/**
 * Das Gebäude am Ziel aus den Kartenkacheln (OpenFreeMap, Ebene "building"), sobald die Karte nah herangezoomt ist.
 * `null`, wenn keins gefunden wird: dann zeichnet die Karte einen Ring.
 */
export function useTargetBuilding(map: RefObject<MapRef | null>, style: StyleSpecification | undefined, target: LatLng | undefined, active: boolean): GeoJSON.Feature | null {
  const [building, setBuilding] = useState<GeoJSON.Feature | null>(null);
  useEffect(() => {
    if (!active || !target) {
      setBuilding(null);
      return;
    }
    let alive = true;
    const layers = buildingLayerIds(style);
    const look = async () => {
      try {
        const [x, y] = await map.current!.project([target.lng, target.lat]);
        const box: [[number, number], [number, number]] = [[x - 120, y - 120], [x + 120, y + 120]];
        const found = await map.current!.queryRenderedFeatures(box, layers.length > 0 ? { layers } : {});
        if (alive) setBuilding(pickBuilding(found, target));
      } catch {
        // Karte noch nicht bereit: der nächste Versuch klappt.
      }
    };
    const first = setTimeout(() => void look(), SETTLE_MS);
    const again = setTimeout(() => void look(), SETTLE_MS + RETRY_MS);
    return () => {
      alive = false;
      clearTimeout(first);
      clearTimeout(again);
    };
  }, [map, style, target?.lat, target?.lng, active]);
  return building;
}

import type { Map as MapLibreMap } from "maplibre-gl";
import { useEffect, useRef, useState } from "react";
import { createMap } from "./createMap";

/** Karte im Container. `map` gibt es sofort (für Marker), `styleReady` erst wenn der Stil geladen ist (für Linien). */
export function useMapInstance() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<MapLibreMap>();
  const [styleReady, setStyleReady] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const created = createMap(container);
    created.once("load", () => setStyleReady(true));
    setMap(created);
    return () => {
      setStyleReady(false);
      setMap(undefined);
      created.remove();
    };
  }, []);

  return { containerRef, map, styleReady };
}

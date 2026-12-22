import { Marker, type Map as MapLibreMap } from "maplibre-gl";
import { useEffect, useRef } from "react";

interface Point {
  readonly id: string;
  readonly lat: number;
  readonly lng: number;
}

/** Ein Marker pro Eintrag: anlegen, nachführen, entfernen. `create` und `update` müssen stabile Funktionen sein. */
export function usePointMarkers<T extends Point>(
  map: MapLibreMap | undefined,
  items: readonly T[],
  create: (item: T) => HTMLElement,
  update: (element: HTMLElement, item: T) => void,
) {
  const entries = useRef(new Map<string, { marker: Marker; element: HTMLElement }>());

  useEffect(() => {
    if (!map) return;
    const known = entries.current;
    for (const item of items) {
      let entry = known.get(item.id);
      if (!entry) {
        const element = create(item);
        entry = { element, marker: new Marker({ element, anchor: "center" }).setLngLat([item.lng, item.lat]).addTo(map) };
        known.set(item.id, entry);
      }
      entry.marker.setLngLat([item.lng, item.lat]);
      update(entry.element, item);
    }
    const current = new Set(items.map((i) => i.id));
    for (const [id, entry] of known) {
      if (current.has(id)) continue;
      entry.marker.remove();
      known.delete(id);
    }
  }, [map, items, create, update]);

  useEffect(() => {
    const known = entries.current;
    return () => {
      for (const entry of known.values()) entry.marker.remove();
      known.clear();
    };
  }, [map]);
}

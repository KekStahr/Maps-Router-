import { Marker, type Map as MapLibreMap } from "maplibre-gl";
import { useEffect, useRef } from "react";
import { createVanElement, updateVanElement, type Van } from "./vanElement";

interface Entry {
  readonly marker: Marker;
  readonly element: HTMLButtonElement;
}

/** Hält pro Auto einen Marker: neu anlegen, bewegen, entfernen. */
export function useVanMarkers(map: MapLibreMap | undefined, vans: readonly Van[], onSelect: (id: string) => void) {
  const entries = useRef(new Map<string, Entry>());
  const select = useRef(onSelect);
  select.current = onSelect;

  useEffect(() => {
    if (!map) return;
    const known = entries.current;
    for (const van of vans) {
      let entry = known.get(van.id);
      if (!entry) {
        const element = createVanElement(() => select.current(van.id));
        entry = { element, marker: new Marker({ element, anchor: "center" }).setLngLat([van.lng, van.lat]).addTo(map) };
        known.set(van.id, entry);
      }
      entry.marker.setLngLat([van.lng, van.lat]);
      updateVanElement(entry.element, van);
    }
    const current = new Set(vans.map((v) => v.id));
    for (const [id, entry] of known) {
      if (current.has(id)) continue;
      entry.marker.remove();
      known.delete(id);
    }
  }, [map, vans]);

  useEffect(() => {
    const known = entries.current;
    return () => {
      for (const entry of known.values()) entry.marker.remove();
      known.clear();
    };
  }, [map]);
}

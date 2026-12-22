import type { StopStatus } from "@maps/domain";
import { Marker, type Map as MapLibreMap } from "maplibre-gl";
import { useEffect } from "react";

export interface PinStop {
  readonly id: string;
  readonly label: string;
  readonly lat: number;
  readonly lng: number;
  readonly status: StopStatus;
}

/** Nummerierte Stopps. Erledigte sind gedämpft. */
export function useStopPins(map: MapLibreMap | undefined, stops: readonly PinStop[]) {
  useEffect(() => {
    if (!map) return;
    const markers = stops.map((stop, i) => {
      const element = document.createElement("div");
      element.className = `map-pin${stop.status === "erledigt" ? " is-done" : ""}`;
      element.textContent = String(i + 1);
      element.setAttribute("role", "img");
      element.setAttribute("aria-label", `Stopp ${i + 1}: ${stop.label}${stop.status === "erledigt" ? ", erledigt" : ""}`);
      return new Marker({ element, anchor: "center" }).setLngLat([stop.lng, stop.lat]).addTo(map);
    });
    return () => markers.forEach((m) => m.remove());
  }, [map, stops]);
}

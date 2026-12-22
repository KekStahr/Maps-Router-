import type { StopRowStatus } from "@maps/backend-client";
import { Marker, type Map as MapLibreMap } from "maplibre-gl";
import { useEffect } from "react";

export interface PinStop {
  readonly id: string;
  readonly label: string;
  readonly lat: number;
  readonly lng: number;
  readonly status: StopRowStatus;
}

/** Nummerierte Stopps. Erledigte sind gedämpft, nicht erreichte und übersprungene rot. */
export function useStopPins(map: MapLibreMap | undefined, stops: readonly PinStop[]) {
  useEffect(() => {
    if (!map) return;
    const markers = stops.map((stop, i) => {
      const element = document.createElement("div");
      const missed = stop.status === "nicht-erreicht" || stop.status === "uebersprungen";
      // classList vor dem Marker: maplibre ergänzt danach seine eigenen Klassen.
      element.classList.add("map-pin", ...(stop.status === "erledigt" ? ["is-done"] : missed ? ["is-missed"] : []));
      element.textContent = String(i + 1);
      element.setAttribute("role", "img");
      const suffix = stop.status === "erledigt" ? ", erledigt" : stop.status === "nicht-erreicht" ? ", nicht erreicht" : stop.status === "uebersprungen" ? ", übersprungen" : "";
      element.setAttribute("aria-label", `Stopp ${i + 1}: ${stop.label}${suffix}`);
      return new Marker({ element, anchor: "center" }).setLngLat([stop.lng, stop.lat]).addTo(map);
    });
    return () => markers.forEach((m) => m.remove());
  }, [map, stops]);
}

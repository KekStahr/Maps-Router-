import type { LatLng, Route } from "@maps/domain";
import { LngLatBounds, type Map as MapLibreMap } from "maplibre-gl";
import { useEffect, useRef } from "react";
import { animationMs } from "./createMap";
import type { PinStop } from "./useStopPins";

/**
 * Passt den Ausschnitt an, wenn die Auswahl oder die Route wechselt, NICHT bei jeder
 * Live-Bewegung (die Position wird nur gelesen).
 */
export function useFitSelection(
  map: MapLibreMap | undefined,
  selectedId: string | undefined,
  route: Route | undefined,
  stops: readonly PinStop[],
  livePosition: LatLng | undefined,
) {
  const live = useRef(livePosition);
  live.current = livePosition;

  useEffect(() => {
    if (!map || selectedId === undefined) return;
    const points: [number, number][] = route
      ? route.legs.flatMap((leg) => leg.shape.map((p): [number, number] => [p.lng, p.lat]))
      : stops.map((s): [number, number] => [s.lng, s.lat]);
    if (live.current) points.push([live.current.lng, live.current.lat]);
    const [first, ...rest] = points;
    if (!first) return;
    const duration = animationMs(600);
    if (rest.length === 0) {
      map.easeTo({ center: first, zoom: 14, duration });
      return;
    }
    const bounds = rest.reduce((b, p) => b.extend(p), new LngLatBounds(first, first));
    map.fitBounds(bounds, { padding: 70, maxZoom: 15, duration });
  }, [map, selectedId, route, stops]);
}

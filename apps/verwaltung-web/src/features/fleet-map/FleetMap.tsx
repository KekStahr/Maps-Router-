import type { LatLng, Route } from "@maps/domain";
import { useMapInstance } from "../../map/useMapInstance";
import { useFitSelection } from "../../map/useFitSelection";
import { useRouteLayers } from "../../map/useRouteLayers";
import { useStopPins, type PinStop } from "../../map/useStopPins";
import { useVanMarkers } from "../../map/useVanMarkers";
import type { Van } from "../../map/vanElement";
import "./fleet-map.css";

interface Props {
  readonly vans: readonly Van[];
  readonly selectedId: string | undefined;
  readonly onSelect: (id: string) => void;
  readonly route: Route | undefined;
  readonly routeError: string | undefined;
  readonly stops: readonly PinStop[];
  readonly livePosition: LatLng | undefined;
}

/** Große Karte: alle Autos live, bei Auswahl Route und nummerierte Stopps. */
export function FleetMap({ vans, selectedId, onSelect, route, routeError, stops, livePosition }: Props) {
  const { containerRef, map, styleReady } = useMapInstance();
  useVanMarkers(map, vans, onSelect);
  useStopPins(map, stops);
  useRouteLayers(map, styleReady, route);
  useFitSelection(map, selectedId, route, stops, livePosition);

  return (
    <div className="fleet-map">
      <div ref={containerRef} className="map-canvas" role="region" aria-label="Karte mit allen Fahrzeugen" />
      {routeError && (
        <p className="map-note" role="status">
          {routeError}
        </p>
      )}
    </div>
  );
}

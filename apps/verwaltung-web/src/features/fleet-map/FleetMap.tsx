import type { LatLng, Route } from "@maps/domain";
import { useMapInstance } from "../../map/useMapInstance";
import { useFitSelection } from "../../map/useFitSelection";
import { useRouteLayers } from "../../map/useRouteLayers";
import { useStopPins, type PinStop } from "../../map/useStopPins";
import { createPlaceElement, updateBranchElement, updateHomeElement, type BranchPin, type HomePin } from "../../map/placeElements";
import { usePointMarkers } from "../../map/usePointMarkers";
import { usePreviewLayer, type PreviewTour } from "../../map/usePreviewLayer";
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
  /** Filialen: immer sichtbar. */
  readonly branches: readonly BranchPin[];
  /** Zuhause: nur von Technikern, die gerade auf dem letzten Stück sind. */
  readonly homes: readonly HomePin[];
  /** Vorschau von "Mehrere Kunden verteilen": farbige Touren. */
  readonly preview: readonly PreviewTour[];
}

/** Große Karte: Filialen, alle Autos live, bei Auswahl Route und nummerierte Stopps. */
export function FleetMap({ vans, selectedId, onSelect, route, routeError, stops, livePosition, branches, homes, preview }: Props) {
  const { containerRef, map, styleReady } = useMapInstance();
  usePointMarkers(map, branches, createPlaceElement, updateBranchElement);
  usePointMarkers(map, homes, createPlaceElement, updateHomeElement);
  useVanMarkers(map, vans, onSelect);
  useStopPins(map, stops);
  useRouteLayers(map, styleReady, route);
  usePreviewLayer(map, styleReady, preview);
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

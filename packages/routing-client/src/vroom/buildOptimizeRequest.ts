import type { LatLng } from "@maps/domain";
import type { StopToOrder } from "./vroomTypes";

/**
 * Body für VROOM `POST /`: ein Fahrzeug, nur `start` (kein `end` = offene Route).
 * VROOM will Koordinaten als [Länge, Breite]. Job-Ids müssen Zahlen sein:
 * wir nehmen den Index in `stops` und mappen danach zurück.
 */
export function buildOptimizeRequest(start: LatLng, stops: readonly StopToOrder[]) {
  return {
    vehicles: [{ id: 1, profile: "car", start: [start.lng, start.lat] }],
    jobs: stops.map((stop, index) => ({
      id: index,
      location: [stop.position.lng, stop.position.lat],
    })),
  };
}

import type { TravelMatrixProvider } from "@maps/routing-client";
import { optimizeOpenTour } from "@maps/tour-optimizer";
import type { OptimizeStops } from "./gatewayServices";

/**
 * Reihenfolge ohne VROOM: Fahrzeit-Matrix vom Anbieter, gerechnet mit `optimizeOpenTour` (offene Tour).
 * Matrix-Index 0 = Start, 1..n = Stopps in Eingabereihenfolge.
 */
export function optimizeWithMatrix(matrixProvider: TravelMatrixProvider): OptimizeStops {
  return async (start, stops, options) => {
    if (stops.length === 0) return [];
    const matrix = await matrixProvider.matrix([start, ...stops.map((s) => s.position)]);
    const pinnedIndex = stops.findIndex((s) => s.id === options.pinFirstStopId);
    const result = optimizeOpenTour({
      matrix: matrix.durationsS,
      ...(pinnedIndex >= 0 && { pinnedFirst: pinnedIndex + 1 }),
    });
    return result.order.map((index) => {
      const stop = stops[index - 1];
      if (!stop) throw new Error(`Optimierer meldet unbekannten Stopp-Index ${index}`);
      return stop.id;
    });
  };
}

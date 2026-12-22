import type { TravelMatrixProvider } from "@maps/routing-client";
import { optimizeScheduledTour, scheduleTour, type ScheduleInput, type TimeWindow } from "@maps/tour-optimizer";
import type { ScheduleStops } from "./gatewayServices";

/**
 * Zeitplan mit Matrix des Anbieters (Index 0 = Start, 1..n = Stopps in Eingabereihenfolge).
 * `manuell`: Reihenfolge bleibt wie geliefert, nur die Zeiten werden gerechnet. `auto`: Reihenfolge nach Zeitkosten.
 */
export function scheduleWithMatrix(matrixProvider: TravelMatrixProvider): ScheduleStops {
  return async (start, stops, options) => {
    const matrix = (await matrixProvider.matrix([start, ...stops.map((s) => s.position)])).durationsS;
    const serviceS = [0, ...stops.map((s) => s.serviceS)];
    const windows: (TimeWindow | undefined)[] = [undefined, ...stops.map((s) => s.window)];
    const base: Omit<ScheduleInput, "order"> = {
      matrix,
      departAt: options.departAt,
      serviceS,
      windows,
      breakS: options.breakS,
      ...(options.shiftEndMs !== undefined && { shiftEndMs: options.shiftEndMs }),
    };
    const pinnedIndex = stops.findIndex((s) => s.id === options.pinFirstStopId);
    const result =
      options.mode === "manuell"
        ? { order: stops.map((_, i) => i + 1), ...scheduleTour({ ...base, order: stops.map((_, i) => i + 1) }) }
        : optimizeScheduledTour({ ...base, ...(pinnedIndex >= 0 && { pinnedFirst: pinnedIndex + 1 }) });
    const idOf = (index: number): string => {
      const stop = stops[index - 1];
      if (!stop) throw new Error(`Optimierer meldet unbekannten Stopp-Index ${index}`);
      return stop.id;
    };
    return {
      order: result.order.map(idOf),
      schedule: result.stops.map(({ stopIndex, ...times }) => ({ id: idOf(stopIndex), ...times })),
      endAt: result.endAt,
      warnings: result.warnings.map((w) => (w.kind === "window" ? { kind: "window", stopId: idOf(w.stopIndex) } : w)),
    };
  };
}

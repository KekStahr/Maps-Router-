import { useMemo } from "react";
import type { FullTour, Technician } from "../../data/rows";
import type { Van } from "../../map/vanElement";
import { liveState } from "../technicians/liveState";
import { hasPosition, type LiveMap } from "./applyLiveChange";

/** Autos für die Karte: nur Techniker mit Ort. Pause und Position aus ergeben kein Auto. */
export function useVans(
  technicians: readonly Technician[],
  live: LiveMap,
  tours: ReadonlyMap<string, FullTour>,
  now: number,
  selectedId: string | undefined,
): Van[] {
  return useMemo(
    () =>
      technicians.flatMap((t) => {
        const row = live.get(t.id);
        if (!hasPosition(row)) return [];
        const state = liveState(tours.get(t.id), row, now);
        return [
          {
            id: t.id,
            name: t.display_name,
            lat: row.lat,
            lng: row.lng,
            heading: row.heading,
            stale: state.word === "Position nicht aktuell",
            state: state.kind,
            stateWord: state.word,
            selected: t.id === selectedId,
          },
        ];
      }),
    [technicians, live, tours, now, selectedId],
  );
}

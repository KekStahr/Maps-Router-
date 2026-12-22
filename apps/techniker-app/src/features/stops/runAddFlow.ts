import { addStops, loadTours, optimizeRemaining, reorderStops, type TourRow } from "@maps/backend-client";
import type { AddressSuggestion, LatLng } from "@maps/domain";
import { gateway } from "../../services/gateway";
import { supabase } from "../../services/supabase";
import { addAddressFlow } from "./addAddressFlow";

async function freshTour(): Promise<TourRow> {
  const tour = (await loadTours(supabase))[0];
  if (!tour) throw new Error("Keine Tour gefunden");
  return tour;
}

/**
 * Adresse zur Tour hinzufügen und neu sortieren (aktueller Stopp bleibt vorn, Erledigte bleiben vorn).
 * `id` bleibt bei Wiederholungen gleich, damit nichts doppelt angelegt wird.
 */
export function runAddFlow(id: string, address: AddressSuggestion, start: LatLng): Promise<void> {
  return addAddressFlow<TourRow>({
    // Frisch laden: das Büro könnte gerade selbst Stopps ergänzt haben.
    addStop: async () => addStops(supabase, await freshTour(), [{ id, address }]),
    reload: freshTour,
    optimize: (tour) =>
      optimizeRemaining(
        gateway,
        start,
        tour.stops.map((s) => ({ id: s.id, lat: s.lat, lng: s.lng, status: s.status })),
      ),
    reorder: (tour, orderedIds) => reorderStops(supabase, tour.id, orderedIds),
  });
}

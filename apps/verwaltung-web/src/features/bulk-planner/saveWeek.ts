import { addStops, type NewStop } from "@maps/backend-client";
import type { LatLng } from "@maps/domain";
import type { SupabaseClient } from "@supabase/supabase-js";
import { findTour, upsertTour } from "../route-planner/tourWrites";
import type { Customer } from "./gatewayInput";
import type { WeekState } from "./weekPlan";

export interface Endpoints {
  readonly start: LatLng;
  readonly end?: { readonly position: LatLng; readonly label: string };
}

const toNewStop = (c: Customer): NewStop => ({
  id: c.id,
  address: c.address,
  ...(c.name && { label: c.name }),
  ...(c.minutes !== undefined && { serviceMinutes: c.minutes }),
});

/**
 * Eine Tour pro Techniker und Tag. Gibt es schon eine, werden die Kunden hinten angehängt (Rückgabe nennt sie).
 * Wiederholbar: Stopps haben feste Ids, doppelt Angelegtes wird ignoriert.
 */
export async function saveWeek(
  supabase: SupabaseClient,
  state: WeekState,
  customers: ReadonlyMap<string, Customer>,
  endpoints: (technicianId: string, day: string) => Endpoints | undefined,
  windowOf: (c: Customer, day: string) => { windowFrom?: string; windowTo?: string },
): Promise<{ day: string; technicianId: string }[]> {
  const appended: { day: string; technicianId: string }[] = [];
  for (const [day, tours] of Object.entries(state.days)) {
    for (const tour of tours) {
      const stops = tour.stopIds.flatMap((id) => {
        const c = customers.get(id);
        return c ? [{ ...toNewStop(c), ...windowOf(c, day) }] : [];
      });
      if (stops.length === 0) continue;
      const existing = await findTour(supabase, tour.technicianId, day);
      if (existing) {
        appended.push({ day, technicianId: tour.technicianId });
        await addStops(supabase, existing, stops);
        continue;
      }
      const ends = endpoints(tour.technicianId, day);
      if (!ends) continue;
      const id = await upsertTour(supabase, tour.technicianId, ends.start, "auto", ends.end, day);
      await addStops(supabase, { id, stops: [] }, stops);
    }
  }
  return appended;
}

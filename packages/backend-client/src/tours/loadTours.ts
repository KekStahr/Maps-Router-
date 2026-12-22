import type { SupabaseClient } from "@supabase/supabase-js";
import { todayInBerlin } from "./todayInBerlin";
import type { TourRow } from "./tourRows";

/** Heutige Touren. Die Datenbank liefert der Verwaltung alle, einem Techniker nur die eigene. */
export async function loadTours(supabase: SupabaseClient): Promise<TourRow[]> {
  const { data, error } = await supabase
    .from("tours")
    .select(
      "id, technician_id, date, start_lat, start_lng, planning, end_lat, end_lng, end_label, stops:tour_stops(*), day_end:tour_day_end(choice, chosen_at, arrived_at, branch:branches(name))",
    )
    .eq("date", todayInBerlin())
    .order("position", { referencedTable: "tour_stops" });
  if (error) throw error;
  return data as unknown as TourRow[];
}

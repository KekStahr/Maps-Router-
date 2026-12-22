import type { SupabaseClient } from "@supabase/supabase-js";

/** Speichert die Reihenfolge. `stopIds` muss alle Stopps der Tour enthalten, sonst lehnt die Datenbank ab. */
export async function reorderStops(
  supabase: SupabaseClient,
  tourId: string,
  stopIds: readonly string[],
): Promise<void> {
  const { error } = await supabase.rpc("reorder_tour_stops", { p_tour_id: tourId, p_stop_ids: stopIds });
  if (error) throw error;
}

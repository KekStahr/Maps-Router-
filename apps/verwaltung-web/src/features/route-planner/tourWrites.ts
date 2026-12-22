import { todayInBerlin, type StopRow } from "@maps/backend-client";
import type { LatLng } from "@maps/domain";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { StopDetails } from "./draft";

/** Einzelne Datenbank-Schritte des Speicherns. Jeder ist bei Wiederholung unschädlich. */

export async function upsertTour(
  supabase: SupabaseClient,
  technicianId: string,
  start: LatLng,
  planning: "auto" | "manuell",
): Promise<string> {
  const { data, error } = await supabase
    .from("tours")
    .upsert(
      { technician_id: technicianId, date: todayInBerlin(), start_lat: start.lat, start_lng: start.lng, planning },
      { onConflict: "technician_id,date" },
    )
    .select("id")
    .single();
  if (error) throw error;
  return (data as { id: string }).id;
}

/** Nur offene Stopps: erledigte und laufende bleiben, auch wenn der Entwurf sie nennt. */
export async function deleteOpenStops(supabase: SupabaseClient, tourId: string, ids: readonly string[]) {
  if (ids.length === 0) return;
  const { error } = await supabase.from("tour_stops").delete().eq("tour_id", tourId).eq("status", "offen").in("id", ids);
  if (error) throw error;
}

export async function readStops(supabase: SupabaseClient, tourId: string): Promise<StopRow[]> {
  const { data, error } = await supabase.from("tour_stops").select("*").eq("tour_id", tourId).order("position");
  if (error) throw error;
  return data as StopRow[];
}

export async function firstBranchPosition(supabase: SupabaseClient): Promise<LatLng | undefined> {
  const { data, error } = await supabase.from("branches").select("lat, lng").order("created_at").order("id").limit(1);
  if (error) throw error;
  return (data as LatLng[])[0];
}

/** Kundendaten, Termin, Gerät und Dauer eines Stopps. Leere Felder werden in der Datenbank zu null. */
export async function updateStopDetails(supabase: SupabaseClient, stopId: string, details: StopDetails) {
  const { error } = await supabase
    .from("tour_stops")
    .update({
      ...(details.label !== undefined && details.label !== "" && { label: details.label }),
      phone: details.phone || null,
      note: details.note || null,
      window_from: details.windowFrom ?? null,
      window_to: details.windowTo ?? null,
      device: details.device ?? null,
      service_minutes: details.serviceMinutes ?? null,
    })
    .eq("id", stopId);
  if (error) throw error;
}

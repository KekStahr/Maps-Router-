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
  /** Ziel der Tour; ohne Ziel bleibt sie offen (Spalten werden leer). */
  end?: { readonly position: LatLng; readonly label: string },
  /** Tag "YYYY-MM-DD", sonst heute. */
  date = todayInBerlin(),
): Promise<string> {
  const { data, error } = await supabase
    .from("tours")
    .upsert(
      { technician_id: technicianId, date, start_lat: start.lat, start_lng: start.lng,
        planning,
        end_lat: end?.position.lat ?? null,
        end_lng: end?.position.lng ?? null,
        end_label: end?.label ?? null,
      },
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
      floor: details.floor?.trim() || null,
      window_from: details.windowFrom ?? null,
      window_to: details.windowTo ?? null,
      device: details.device ?? null,
      service_minutes: details.serviceMinutes ?? null,
    })
    .eq("id", stopId);
  if (error) throw error;
}

/** Tour eines Technikers an einem Tag, mit Stopps (für Anhängen). `undefined` = noch keine. */
export async function findTour(supabase: SupabaseClient, technicianId: string, date: string): Promise<{ id: string; stops: StopRow[] } | undefined> {
  const { data, error } = await supabase
    .from("tours")
    .select("id, stops:tour_stops(*)")
    .eq("technician_id", technicianId)
    .eq("date", date)
    .maybeSingle();
  if (error) throw error;
  return (data as { id: string; stops: StopRow[] } | null) ?? undefined;
}

/** Nicht erreicht oder übersprungen: wieder offen, der Techniker fährt den Kunden erneut an. */
export async function reopenStop(supabase: SupabaseClient, stopId: string) {
  const { error } = await supabase.from("tour_stops").update({ status: "offen" }).eq("id", stopId);
  if (error) throw error;
}

/** Nur Stopps, die nicht laufen oder erledigt sind. */
export async function removeStop(supabase: SupabaseClient, stopId: string) {
  const { error } = await supabase.from("tour_stops").delete().eq("id", stopId).in("status", ["offen", "nicht-erreicht", "uebersprungen"]);
  if (error) throw error;
}

/** Stopp ans Ende einer anderen Tour hängen, dort wieder offen. */
export async function moveStopToTour(supabase: SupabaseClient, stopId: string, target: { readonly id: string; readonly stops: readonly { position: number }[] }) {
  const position = Math.max(-1, ...target.stops.map((s) => s.position)) + 1;
  const { error } = await supabase.from("tour_stops").update({ tour_id: target.id, position, status: "offen" }).eq("id", stopId);
  if (error) throw error;
}

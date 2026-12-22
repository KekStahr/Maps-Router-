import type { SupabaseClient } from "@supabase/supabase-js";

/** melden = Stopp bleibt aktuell; spaeter = ans Ende der Tour; ueberspringen = fällt aus der Tour. */
export type UnreachableAction = "spaeter" | "ueberspringen" | "melden";

/**
 * "Kunde nicht erreicht". Die Datenbank zählt den Versuch, benachrichtigt das Büro und prüft die Freigabe
 * der Verwaltung (sonst Fehler 42501 "Das hat die Verwaltung nicht freigegeben.").
 */
export async function reportStopUnreachable(
  supabase: SupabaseClient,
  stopId: string,
  action: UnreachableAction,
  note?: string,
): Promise<void> {
  const { error } = await supabase.rpc("report_stop_unreachable", {
    p_stop_id: stopId,
    p_action: action,
    ...(note !== undefined && { p_note: note }),
  });
  if (error) throw error;
}

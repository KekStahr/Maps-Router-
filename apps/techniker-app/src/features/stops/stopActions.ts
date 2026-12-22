import { reportStopUnreachable } from "@maps/backend-client";
import { supabase } from "../../services/supabase";

/** Techniker dürfen nur Status, Reihenfolge, Ankunft, ETA und Notiz zum Erledigen ändern (Regel in der Datenbank). */
async function updateStop(stopId: string, patch: Record<string, unknown>): Promise<void> {
  const { data, error } = await supabase.from("tour_stops").update(patch).eq("id", stopId).select("id");
  if (error) throw error;
  // Die Datenbank meldet bei gesperrten Zeilen keinen Fehler, sondern ändert nichts.
  if (!data || data.length === 0) throw new Error("Nicht gespeichert");
}

export const startStop = (stopId: string) => updateStop(stopId, { status: "unterwegs" });

/**
 * Anderes Ziel: der bisherige Stopp wird wieder offen (Ankunft zurückgesetzt), dann geht es zum neuen.
 * Erst zurücksetzen: Schlägt der Start fehl, ist nur kein Stopp unterwegs, nie zwei.
 */
export async function switchTarget(fromId: string | undefined, toId: string): Promise<void> {
  if (fromId && fromId !== toId) await updateStop(fromId, { status: "offen", arrived_at: null });
  await startStop(toId);
}

/** "Kunde nicht erreicht": melden, später nochmal (ans Ende) oder überspringen. Die Datenbank prüft die Freigabe des Büros. */
export const reportUnreachable = (stopId: string, action: "melden" | "spaeter" | "ueberspringen", note?: string) =>
  reportStopUnreachable(supabase, stopId, action, note);

export const finishStop = (stopId: string, doneNote?: string) =>
  updateStop(stopId, { status: "erledigt", ...(doneNote !== undefined && { done_note: doneNote }) });

/** "Angekommen" einmal setzen: nur wenn noch leer. Fehler sind hier nicht schlimm, der nächste Fix versucht es erneut. */
export async function markStopArrived(stopId: string): Promise<boolean> {
  const { error } = await supabase
    .from("tour_stops")
    .update({ arrived_at: new Date().toISOString() })
    .eq("id", stopId)
    .is("arrived_at", null);
  return !error;
}

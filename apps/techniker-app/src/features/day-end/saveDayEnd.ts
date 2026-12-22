import type { LatLng } from "@maps/domain";
import { supabase } from "../../services/supabase";
import { startSharing, stopSharing } from "../live-position/sharing";
import { nearestBranch, type Branch } from "./dayEndTarget";

// arrived_at wird mit zurückgesetzt, falls die Wahl geändert wird (die Datenbank erlaubt es nur bei der Filiale).
const upsertChoice = async (tourId: string, choice: "nach-hause" | "filiale", branchId: string | null) => {
  const { error } = await supabase
    .from("tour_day_end")
    .upsert({ tour_id: tourId, choice, branch_id: branchId, arrived_at: null });
  if (error) throw error;
};

/**
 * "Nach Hause": Erst das Senden stoppen, dann die Wahl speichern (die Datenbank schaltet die Position aus).
 * Der Heimweg läuft nur auf dem Handy.
 */
export async function chooseHome(tourId: string): Promise<void> {
  await stopSharing();
  try {
    await upsertChoice(tourId, "nach-hause", null);
  } catch (error) {
    void startSharing();
    throw error;
  }
}

/**
 * "Zurück zur Filiale": die Filiale aus dem Profil (`branchId`), sonst die nächste (Luftlinie von `from`).
 * Gesendet wird weiter bis zur Ankunft.
 */
export async function chooseBranch(tourId: string, from: LatLng, branchId?: string): Promise<void> {
  if (branchId) return upsertChoice(tourId, "filiale", branchId);
  const { data, error } = await supabase.from("branches").select("id, name, lat, lng");
  if (error) throw error;
  const branch = nearestBranch(from, (data ?? []) as Branch[]);
  if (!branch) throw new Error("Es ist noch keine Filiale eingetragen. Frag dein Büro.");
  await upsertChoice(tourId, "filiale", branch.id);
}

import AsyncStorage from "@react-native-async-storage/async-storage";
import type { LatLng } from "@maps/domain";
import { supabase } from "../../services/supabase";

/** Wohin es gerade zur Filiale geht. Liegt im Speicher des Handys, damit auch die Hintergrundaufgabe es kennt. */
const KEY = "day-end.branch-target";

export interface BranchTarget extends LatLng {
  readonly tourId: string;
}

export const saveBranchTarget = (target: BranchTarget) => AsyncStorage.setItem(KEY, JSON.stringify(target));
export const clearBranchTarget = () => AsyncStorage.removeItem(KEY);

export async function loadBranchTarget(): Promise<BranchTarget | null> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as BranchTarget;
  } catch {
    return null;
  }
}

/** "Angekommen an der Filiale": setzt die Zeit einmal (nur wenn noch leer). Die Datenbank schaltet dann die Position aus. */
export async function markBranchArrived(tourId: string): Promise<void> {
  const { error } = await supabase
    .from("tour_day_end")
    .update({ arrived_at: new Date().toISOString() })
    .eq("tour_id", tourId)
    .is("arrived_at", null);
  if (error) throw error;
  await clearBranchTarget();
}

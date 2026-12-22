import type { AddressSuggestion } from "@maps/domain";
import { supabase } from "../../services/supabase";
import { homeUpdate, type StartFrom } from "./settingsLogic";

// RLS erlaubt dem Techniker nur diese Spalten der eigenen Zeile.
export async function saveHome(userId: string, address: AddressSuggestion): Promise<void> {
  const { error } = await supabase.from("profiles").update(homeUpdate(address)).eq("id", userId);
  if (error) throw error;
}

export async function saveStartFrom(userId: string, startFrom: StartFrom): Promise<void> {
  const { error } = await supabase.from("profiles").update({ start_from: startFrom }).eq("id", userId);
  if (error) throw error;
}

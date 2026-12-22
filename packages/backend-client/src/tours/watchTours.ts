import type { SupabaseClient } from "@supabase/supabase-js";

/** Mehrere Änderungen kommen oft kurz nacheinander: kurz sammeln, dann einmal melden. */
const COLLECT_MS = 150;

/**
 * Ruft `onChange` auf, sobald sich Touren ändern, und nach jedem (Wieder-)Verbinden, weil dazwischen
 * Änderungen verloren gehen können. Stopps und Feierabend-Wahl ändern in der Datenbank immer auch die Tour mit.
 * Rückgabe beendet das Zuhören.
 */
export function watchTours(supabase: SupabaseClient, onChange: () => void): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const notify = () => {
    clearTimeout(timer);
    timer = setTimeout(onChange, COLLECT_MS);
  };
  const channel = supabase
    .channel("tours")
    .on("postgres_changes", { event: "*", schema: "public", table: "tours" }, notify)
    .subscribe((status) => {
      if (status === "SUBSCRIBED") notify();
    });
  return () => {
    clearTimeout(timer);
    void supabase.removeChannel(channel);
  };
}

import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import { AppState } from "react-native";
import { env } from "./env";

// Platzhalter nur, damit der Import ohne Einstellungen nicht abstürzt (App.tsx zeigt dann die Meldung).
export const supabase = createClient(env.supabaseUrl || "https://missing.invalid", env.supabaseKey || "missing", {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Im Hintergrund soll der Token nicht ständig erneuert werden.
AppState.addEventListener("change", (state) => {
  if (state === "active") void supabase.auth.startAutoRefresh();
  else void supabase.auth.stopAutoRefresh();
});
void supabase.auth.startAutoRefresh();

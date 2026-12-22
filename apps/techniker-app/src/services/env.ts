// Expo ersetzt nur den direkten Zugriff `process.env.EXPO_PUBLIC_...` beim Bündeln.
declare const process: { env: Record<string, string | undefined> };

export const env = {
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? "",
  supabaseKey: process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "",
  gatewayUrl: process.env.EXPO_PUBLIC_GATEWAY_URL ?? "",
  /** Optional: GeoJSON mit festen Blitzern (infra/blitzer). Ohne Adresse gibt es keine Warnung. */
  blitzerUrl: process.env.EXPO_PUBLIC_BLITZER_URL ?? "",
};

/** Fehlende Einstellung: die App zeigt dann eine Meldung statt abzustürzen. */
export const envProblem: string | null =
  env.supabaseUrl && env.supabaseKey && env.gatewayUrl
    ? null
    : "Die App ist noch nicht eingerichtet. Bitte melde dich bei deinem Büro.";

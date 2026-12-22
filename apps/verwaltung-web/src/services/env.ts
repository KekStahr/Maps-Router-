export interface Env {
  readonly supabaseUrl: string;
  readonly supabaseKey: string;
  readonly gatewayUrl: string;
}

export type EnvResult =
  | { readonly ok: true; readonly env: Env }
  | { readonly ok: false; readonly missing: readonly string[] };

const NAMES = ["VITE_SUPABASE_URL", "VITE_SUPABASE_PUBLISHABLE_KEY", "VITE_GATEWAY_URL"] as const;

/** Liest die drei Einstellungen. Fehlt eine, zeigt die Seite eine Meldung statt leer zu bleiben. */
export function readEnv(source: Record<string, unknown>): EnvResult {
  const value = (name: string): string => {
    const raw = source[name];
    return typeof raw === "string" ? raw.trim() : "";
  };
  const missing = NAMES.filter((name) => value(name) === "");
  if (missing.length > 0) return { ok: false, missing };
  return {
    ok: true,
    env: {
      supabaseUrl: value(NAMES[0]),
      supabaseKey: value(NAMES[1]),
      gatewayUrl: value(NAMES[2]),
    },
  };
}

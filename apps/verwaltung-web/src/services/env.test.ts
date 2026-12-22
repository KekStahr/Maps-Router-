import { describe, expect, it } from "vitest";
import { readEnv } from "./env";

describe("readEnv", () => {
  it("nennt fehlende Einstellungen", () => {
    const result = readEnv({ VITE_SUPABASE_URL: "https://x.supabase.co", VITE_GATEWAY_URL: "  " });
    expect(result).toEqual({ ok: false, missing: ["VITE_SUPABASE_PUBLISHABLE_KEY", "VITE_GATEWAY_URL"] });
  });

  it("liefert alle Werte, wenn sie da sind", () => {
    const result = readEnv({ VITE_SUPABASE_URL: "a", VITE_SUPABASE_PUBLISHABLE_KEY: "b", VITE_GATEWAY_URL: "c" });
    expect(result).toEqual({ ok: true, env: { supabaseUrl: "a", supabaseKey: "b", gatewayUrl: "c" } });
  });
});

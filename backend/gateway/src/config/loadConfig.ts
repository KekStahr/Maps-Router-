import * as z from "zod";
import type { GatewayConfig } from "./gatewayConfig";

const urlText = z
  .url({ error: "muss eine gültige URL sein" })
  .transform((value) => value.replace(/\/+$/, ""));

/** Render liefert interne Adressen als "host:port" (fromService hostport): `http://` davorsetzen. */
const internalUrlText = z.preprocess(
  (value) => (typeof value === "string" && !value.includes("://") ? `http://${value}` : value),
  urlText,
);

const envSchema = z
  .object({
    SUPABASE_URL: urlText,
    ROUTING_PROVIDER: z.enum(["geoapify", "selfhosted"]).default("geoapify"),
    VALHALLA_URL: internalUrlText.optional(),
    VROOM_URL: internalUrlText.optional(),
    GEOAPIFY_API_KEY: z.string().min(1).optional(),
    PHOTON_URL: internalUrlText.optional(),
    WEB_ORIGINS: z
      .string()
      .default("")
      .transform((text) => text.split(",").map((part) => part.trim()).filter(Boolean))
      .pipe(z.array(z.url({ error: "muss Adressen wie https://buero.example enthalten" }).transform((url) => new URL(url).origin))),
    PORT: z.coerce.number().int().min(1).max(65535).default(10000),
  })
  .superRefine((env, ctx) => {
    const need = (name: string, present: boolean) => {
      if (!present) ctx.addIssue({ code: "custom", path: [name], message: "fehlt" });
    };
    if (env.ROUTING_PROVIDER === "geoapify") {
      need("GEOAPIFY_API_KEY", env.GEOAPIFY_API_KEY !== undefined);
    } else {
      need("VALHALLA_URL", env.VALHALLA_URL !== undefined);
      need("VROOM_URL", env.VROOM_URL !== undefined);
      need("GEOAPIFY_API_KEY oder PHOTON_URL", env.GEOAPIFY_API_KEY !== undefined || env.PHOTON_URL !== undefined);
    }
  });

/** Liest und prüft die Umgebung. Wirft eine deutsche Fehlermeldung ohne Werte (keine Schlüssel im Log). */
export function loadConfig(env: Record<string, string | undefined>): GatewayConfig {
  // Leere Variablen (Render legt sync:false-Werte manchmal leer an) zählen als nicht gesetzt.
  const cleaned = Object.fromEntries(Object.entries(env).filter(([, value]) => value));
  const result = envSchema.safeParse(cleaned);
  if (!result.success) {
    const problems = result.error.issues
      .map((issue) => `${issue.path.join(".") || "Umgebung"}: ${issue.message}`)
      .join("; ");
    throw new Error(`Ungültige Einstellungen: ${problems}`);
  }
  const e = result.data;
  return {
    port: e.PORT,
    supabaseUrl: e.SUPABASE_URL,
    routingProvider: e.ROUTING_PROVIDER,
    webOrigins: e.WEB_ORIGINS,
    ...(e.VALHALLA_URL !== undefined && { valhallaUrl: e.VALHALLA_URL }),
    ...(e.VROOM_URL !== undefined && { vroomUrl: e.VROOM_URL }),
    ...(e.GEOAPIFY_API_KEY !== undefined && { geoapifyApiKey: e.GEOAPIFY_API_KEY }),
    ...(e.PHOTON_URL !== undefined && { photonUrl: e.PHOTON_URL }),
  };
}

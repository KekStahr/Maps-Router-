import { serve } from "@hono/node-server";
import { createSupabaseVerifier } from "./auth/createSupabaseVerifier";
import { loadConfig } from "./config/loadConfig";
import { createRateLimiter } from "./rate-limit/createRateLimiter";
import { createApp } from "./server";
import { createServices } from "./wiring/createServices";

/** Startpunkt: Einstellungen prüfen (bei Fehler sofort beenden), App bauen, Port öffnen. */
function main(): void {
  let config;
  try {
    config = loadConfig(process.env);
  } catch (error) {
    console.error(`[gateway] ${error instanceof Error ? error.message : "Start nicht möglich"}`);
    process.exit(1);
  }

  const app = createApp({
    verifyToken: createSupabaseVerifier(config.supabaseUrl),
    // 120 Anfragen pro Minute und Benutzer: reicht für Adress-Tippen mit Debounce.
    rateLimiter: createRateLimiter({ limit: 120, windowMs: 60_000 }),
    companyRateLimiter: createRateLimiter({ limit: 600, windowMs: 60_000 }),
    // /optimize rechnet teuer: strenger (siehe server.ts).
    optimizeRateLimiter: createRateLimiter({ limit: 10, windowMs: 60_000 }),
    optimizeCompanyRateLimiter: createRateLimiter({ limit: 30, windowMs: 60_000 }),
    services: createServices(config),
    webOrigins: config.webOrigins,
  });

  serve({ fetch: app.fetch, port: config.port }, (info) => {
    console.log(`[gateway] läuft auf Port ${info.port} (Routing: ${config.routingProvider})`);
  });
}

main();

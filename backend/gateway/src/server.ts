import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { cors } from "hono/cors";
import { authMiddleware, type AuthVariables } from "./auth/authMiddleware";
import type { VerifyToken } from "./auth/authUser";
import { ApiError } from "./errors/apiError";
import { handleError, handleNotFound } from "./errors/handleError";
import type { RateLimiter } from "./rate-limit/createRateLimiter";
import { createRateLimiter } from "./rate-limit/createRateLimiter";
import { optimizeGuardMiddleware } from "./rate-limit/optimizeGuardMiddleware";
import { rateLimitMiddleware } from "./rate-limit/rateLimitMiddleware";
import { createAddressesRoute } from "./routes/addressesRoute";
import { createDistributeRoute } from "./routes/distributeRoute";
import { createHealthRoute } from "./routes/healthRoute";
import { createOptimizeRoute } from "./routes/optimizeRoute";
import { createRouteRoute } from "./routes/routeRoute";
import type { GatewayServices } from "./wiring/gatewayServices";

export interface ServerDependencies {
  readonly verifyToken: VerifyToken;
  /** Grenze pro Benutzer. */
  readonly rateLimiter: RateLimiter;
  /** Grenze für alle Benutzer einer Firma zusammen. */
  readonly companyRateLimiter: RateLimiter;
  /** Strengere Grenzen nur für /optimize und /distribute (rechnen teuer). Standard: 10 pro Minute und Benutzer, 30 pro Firma. */
  readonly optimizeRateLimiter?: RateLimiter;
  readonly optimizeCompanyRateLimiter?: RateLimiter;
  readonly services: GatewayServices;
  /** Web-Adressen, die im Browser zugreifen dürfen (Verwaltung). Die Handy-App braucht das nicht. */
  readonly webOrigins?: readonly string[];
}

/** Baut die App aus fertigen Bausteinen. Kennt weder Umgebung noch Netz, darum gut testbar. */
export function createApp(deps: ServerDependencies): Hono {
  const app = new Hono();
  app.onError(handleError);
  app.notFound(handleNotFound);

  // Antworten enthalten Firmendaten: nicht zwischenspeichern, Inhaltstyp nicht erraten lassen.
  app.use("*", async (c, next) => {
    await next();
    c.res.headers.set("Cache-Control", "no-store");
    c.res.headers.set("X-Content-Type-Options", "nosniff");
  });

  // Vor der Anmeldung: der Browser fragt erst ohne Token an (Preflight).
  app.use(
    "*",
    cors({
      origin: [...(deps.webOrigins ?? [])],
      allowMethods: ["GET", "POST"],
      allowHeaders: ["Authorization", "Content-Type"],
      maxAge: 3600,
    }),
  );

  // Ohne Anmeldung: nur der Health Check.
  app.route("/", createHealthRoute());

  // Alles andere: erst Anmeldung, dann Mengenbegrenzung pro Benutzer und Firma, dann Größenlimit.
  const secured = new Hono<{ Variables: AuthVariables }>();
  secured.use("*", authMiddleware(deps.verifyToken));
  secured.use("*", rateLimitMiddleware(deps.rateLimiter, "id"));
  secured.use("*", rateLimitMiddleware(deps.companyRateLimiter, "companyId"));
  // /distribute rechnet wie /optimize: dieselben Zähler und höchstens eine Berechnung gleichzeitig pro Benutzer.
  const perUser = rateLimitMiddleware(deps.optimizeRateLimiter ?? createRateLimiter({ limit: 10, windowMs: 60_000 }), "id");
  const perCompany = rateLimitMiddleware(deps.optimizeCompanyRateLimiter ?? createRateLimiter({ limit: 30, windowMs: 60_000 }), "companyId");
  const guard = optimizeGuardMiddleware();
  for (const path of ["/optimize", "/distribute"]) secured.use(path, perUser, perCompany, guard);
  secured.use(
    "*",
    bodyLimit({
      maxSize: 256 * 1024,
      onError: () => {
        throw new ApiError(413, "Die Anfrage ist zu groß.");
      },
    }),
  );
  secured.route("/", createRouteRoute(deps.services));
  secured.route("/", createOptimizeRoute(deps.services));
  secured.route("/", createDistributeRoute(deps.services));
  secured.route("/", createAddressesRoute(deps.services));
  app.route("/", secured);

  return app;
}

import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { authMiddleware, type AuthVariables } from "./auth/authMiddleware";
import type { VerifyToken } from "./auth/authUser";
import { ApiError } from "./errors/apiError";
import { handleError, handleNotFound } from "./errors/handleError";
import type { RateLimiter } from "./rate-limit/createRateLimiter";
import { rateLimitMiddleware } from "./rate-limit/rateLimitMiddleware";
import { createAddressesRoute } from "./routes/addressesRoute";
import { createHealthRoute } from "./routes/healthRoute";
import { createOptimizeRoute } from "./routes/optimizeRoute";
import { createRouteRoute } from "./routes/routeRoute";
import type { GatewayServices } from "./wiring/gatewayServices";

export interface ServerDependencies {
  readonly verifyToken: VerifyToken;
  readonly rateLimiter: RateLimiter;
  readonly services: GatewayServices;
}

/** Baut die App aus fertigen Bausteinen. Kennt weder Umgebung noch Netz, darum gut testbar. */
export function createApp(deps: ServerDependencies): Hono {
  const app = new Hono();
  app.onError(handleError);
  app.notFound(handleNotFound);

  // Ohne Anmeldung: nur der Health Check.
  app.route("/", createHealthRoute());

  // Alles andere: erst Anmeldung, dann Mengenbegrenzung pro Benutzer, dann Größenlimit.
  const secured = new Hono<{ Variables: AuthVariables }>();
  secured.use("*", authMiddleware(deps.verifyToken));
  secured.use("*", rateLimitMiddleware(deps.rateLimiter));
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
  secured.route("/", createAddressesRoute(deps.services));
  app.route("/", secured);

  return app;
}

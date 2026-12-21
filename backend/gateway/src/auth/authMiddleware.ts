import type { MiddlewareHandler } from "hono";
import { ApiError } from "../errors/apiError";
import type { AuthUser, VerifyToken } from "./authUser";
import { extractBearerToken } from "./extractBearerToken";

/** Typen für `c.get("user")` in den Routen. */
export interface AuthVariables {
  user: AuthUser;
}

/** Lässt nur Anfragen mit gültigem Supabase-Token durch und legt den Benutzer in `c.var.user` ab. */
export function authMiddleware(verifyToken: VerifyToken): MiddlewareHandler<{ Variables: AuthVariables }> {
  return async (c, next) => {
    const token = extractBearerToken(c.req.header("Authorization"));
    if (!token) throw new ApiError(401, "Bitte zuerst anmelden.");
    try {
      c.set("user", await verifyToken(token));
    } catch {
      // Grund (abgelaufen, falsche Signatur, ...) bewusst nicht nach außen geben.
      throw new ApiError(401, "Anmeldung ungültig oder abgelaufen. Bitte neu anmelden.");
    }
    await next();
  };
}

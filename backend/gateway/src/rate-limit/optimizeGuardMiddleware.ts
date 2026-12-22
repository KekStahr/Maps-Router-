import type { MiddlewareHandler } from "hono";
import type { AuthVariables } from "../auth/authMiddleware";
import { ApiError } from "../errors/apiError";

/**
 * Die Optimierung rechnet synchron und teuer (bis ca. 0,2 s CPU): pro Benutzer nur eine gleichzeitig,
 * sonst blockieren wenige Konten den ganzen Server. Muss nach `authMiddleware` laufen.
 */
export function optimizeGuardMiddleware(): MiddlewareHandler<{ Variables: AuthVariables }> {
  const running = new Set<string>();
  return async (c, next) => {
    const id = c.get("user").id;
    if (running.has(id)) throw new ApiError(429, "Bitte warten, die letzte Berechnung läuft noch.", 1);
    running.add(id);
    try {
      await next();
    } finally {
      running.delete(id);
    }
  };
}

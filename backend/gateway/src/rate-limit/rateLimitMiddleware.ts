import type { MiddlewareHandler } from "hono";
import type { AuthVariables } from "../auth/authMiddleware";
import { ApiError } from "../errors/apiError";
import type { RateLimiter } from "./createRateLimiter";

/**
 * Muss nach `authMiddleware` laufen: zählt pro Benutzer oder pro Firma, nicht pro IP (Handys wechseln die IP).
 * Die Grenze pro Firma sorgt dafür, dass keine Firma das Kontingent der anderen aufbraucht.
 */
export function rateLimitMiddleware(
  limiter: RateLimiter,
  countBy: "id" | "companyId",
): MiddlewareHandler<{ Variables: AuthVariables }> {
  return async (c, next) => {
    const result = limiter.hit(c.get("user")[countBy]);
    if (!result.allowed) {
      throw new ApiError(429, "Zu viele Anfragen. Bitte kurz warten.", result.retryAfterS);
    }
    await next();
  };
}

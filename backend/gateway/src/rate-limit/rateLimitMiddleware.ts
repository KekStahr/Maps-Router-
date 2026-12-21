import type { MiddlewareHandler } from "hono";
import type { AuthVariables } from "../auth/authMiddleware";
import { ApiError } from "../errors/apiError";
import type { RateLimiter } from "./createRateLimiter";

/** Muss nach `authMiddleware` laufen: zählt pro Benutzer, nicht pro IP (Handys wechseln die IP). */
export function rateLimitMiddleware(limiter: RateLimiter): MiddlewareHandler<{ Variables: AuthVariables }> {
  return async (c, next) => {
    const result = limiter.hit(c.get("user").id);
    if (!result.allowed) {
      throw new ApiError(429, "Zu viele Anfragen. Bitte kurz warten.", result.retryAfterS);
    }
    await next();
  };
}

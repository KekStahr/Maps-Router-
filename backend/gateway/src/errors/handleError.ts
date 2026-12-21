import type { Context } from "hono";
import { toApiError } from "./toApiError";

/** Hono `onError`: antwortet immer mit `{ error: "..." }`, loggt nur Art und Status. */
export function handleError(error: unknown, c: Context): Response {
  const apiError = toApiError(error);
  if (apiError.status >= 500) {
    // Kein Body, keine URL (kann Schlüssel enthalten): nur Name und Status.
    const name = error instanceof Error ? error.name : "unbekannt";
    console.error(`[gateway] ${c.req.method} ${c.req.path} -> ${apiError.status} (${name})`);
  }
  if (apiError.retryAfterS !== undefined) {
    c.header("Retry-After", String(apiError.retryAfterS));
  }
  return c.json({ error: apiError.message }, apiError.status);
}

/** Hono `notFound`: unbekannter Pfad. */
export function handleNotFound(c: Context): Response {
  return c.json({ error: "Diese Adresse gibt es nicht." }, 404);
}

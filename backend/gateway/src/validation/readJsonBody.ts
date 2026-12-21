import type { Context } from "hono";
import { ApiError } from "../errors/apiError";

/** Liest den JSON-Body. Kaputtes JSON wird zu 400 statt zu einem Serverfehler. */
export async function readJsonBody(c: Context): Promise<unknown> {
  try {
    return await c.req.json();
  } catch {
    throw new ApiError(400, "Die Anfrage enthält kein gültiges JSON.");
  }
}

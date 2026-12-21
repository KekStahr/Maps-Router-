import type * as z from "zod";
import { ApiError } from "../errors/apiError";

/** Prüft Daten gegen ein Schema. Bei Fehler: 400 mit den betroffenen Feldern (ohne Werte). */
export function parseOrThrow<T extends z.ZodType>(schema: T, data: unknown): z.output<T> {
  const result = schema.safeParse(data);
  if (result.success) return result.data;
  const fields = [...new Set(result.error.issues.map((i) => i.path.join(".") || "Anfrage"))];
  throw new ApiError(400, `Ungültige Eingabe bei: ${fields.slice(0, 5).join(", ")}.`);
}

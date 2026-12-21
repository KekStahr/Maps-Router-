import { RoutingHttpError } from "@maps/routing-client";
import { ApiError } from "./apiError";

/**
 * Übersetzt jeden Fehler in einen `ApiError` mit deutscher Meldung.
 * Antworttexte der Upstream-Server werden bewusst verworfen (nie an den Client).
 */
export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (error instanceof RoutingHttpError) {
    // Valhalla/VROOM melden "keine Route/ungültige Position" als 4xx.
    if (error.status >= 400 && error.status < 500) {
      return new ApiError(422, "Für diese Punkte konnte keine Route berechnet werden.");
    }
    return new ApiError(502, "Der Routing-Server hat einen Fehler gemeldet.");
  }
  if (error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError")) {
    return new ApiError(504, "Der Routing-Server antwortet nicht rechtzeitig.");
  }
  if (error instanceof Error && error.message.startsWith("VROOM")) {
    // Fehler aus mapOptimizeResponse, z. B. nicht eingeplante Stopps.
    return new ApiError(422, "Die Stopps konnten nicht in eine Reihenfolge gebracht werden.");
  }
  if (error instanceof TypeError) {
    // fetch wirft TypeError, wenn der Server nicht erreichbar ist.
    return new ApiError(502, "Der Routing-Server ist nicht erreichbar.");
  }
  return new ApiError(500, "Interner Fehler. Bitte später noch einmal versuchen.");
}

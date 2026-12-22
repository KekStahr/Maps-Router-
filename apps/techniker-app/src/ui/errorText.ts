import { GatewayError } from "@maps/backend-client";

/** Meldung für Fehler, die der Techniker sehen darf. Das Gateway liefert schon deutschen Text (auch bei 403). */
export function errorText(error: unknown): string {
  if (error instanceof GatewayError) return error.message;
  const code = (error as { code?: unknown } | null)?.code;
  if (code === "42501") return "Das ist gerade nicht erlaubt. Bitte frag dein Büro.";
  return "Das hat nicht geklappt. Bitte nochmal versuchen.";
}

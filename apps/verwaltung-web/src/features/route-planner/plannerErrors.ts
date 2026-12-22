import { GatewayError } from "@maps/backend-client";

export class NoStartError extends Error {
  constructor() {
    super(
      "Es gibt keinen Startpunkt: keine aktuelle Position, keine Heimatadresse im Profil und keine Filiale. Bitte die Heimatadresse des Technikers eintragen oder eine Filiale anlegen.",
    );
  }
}

/** Fehler der Datenbank sind einfache Objekte mit `code`, keine Error-Instanzen. */
export function hasCode(error: unknown, code: string): boolean {
  return typeof error === "object" && error !== null && (error as { code?: unknown }).code === code;
}

/** Deutscher Satz für die Anzeige. Gateway-Meldungen sind schon deutsch. */
export function describeError(error: unknown): string {
  if (error instanceof GatewayError || error instanceof NoStartError) return error.message;
  if (hasCode(error, "PT409")) {
    return "Die Stoppliste hat sich inzwischen geändert und wurde neu geladen. Deine Änderungen sind noch da. Bitte noch einmal berechnen.";
  }
  return "Das Speichern hat nicht geklappt. Bitte noch einmal versuchen.";
}

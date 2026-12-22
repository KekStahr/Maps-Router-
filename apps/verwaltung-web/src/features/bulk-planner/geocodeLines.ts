import { GatewayError, type GatewayClient } from "@maps/backend-client";
import type { AddressSuggestion, LatLng } from "@maps/domain";
import type { ParsedLine } from "./parseLines";
import { isUncertain } from "./uncertain";

/** Eine Zeile mit Suchergebnis. `choice` = gewählter Vorschlag, bei unsicheren erst nach Bestätigung. */
export interface Entry {
  readonly id: string;
  readonly line: ParsedLine;
  readonly suggestions?: readonly AddressSuggestion[];
  readonly choice?: number;
  readonly uncertain?: boolean;
  readonly error?: string;
}

const DELAY_MS = 250;
const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve) => {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => (clearTimeout(timer), resolve()), { once: true });
  });

/** Nacheinander suchen, mit kleiner Pause, damit der Adressdienst nicht überlastet wird. */
export async function geocodeEntries(
  gateway: Pick<GatewayClient, "suggestAddresses">,
  entries: readonly Entry[],
  near: LatLng | undefined,
  onEntry: (entry: Entry) => void,
  signal: AbortSignal,
): Promise<void> {
  for (const [i, entry] of entries.entries()) {
    if (signal.aborted) return;
    if (entry.suggestions) continue;
    if (i > 0) await wait(DELAY_MS, signal);
    try {
      const suggestions = await gateway.suggestAddresses(entry.line.address, near, signal);
      if (signal.aborted) return;
      const uncertain = isUncertain(entry.line.address, suggestions[0]?.label);
      onEntry({ ...entry, suggestions, uncertain, ...(!uncertain && { choice: 0 }) });
    } catch (e) {
      if (signal.aborted) return;
      onEntry({ ...entry, suggestions: [], uncertain: true, error: e instanceof GatewayError ? e.message : "Die Adresssuche hat nicht geklappt." });
    }
  }
}

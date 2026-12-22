import { useCallback, useRef, useState } from "react";
import { errorText } from "./errorText";

/**
 * Führt eine Aktion aus (z. B. Status speichern) und merkt sich Wartezustand und Fehler.
 * Ein Fehler bleibt sichtbar, bis es wieder klappt: nichts geht still verloren.
 */
export function useAction<A extends unknown[]>(action: (...args: A) => Promise<void>, toText: (e: unknown) => string = errorText) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const running = useRef(false);

  const run = useCallback(
    async (...args: A) => {
      if (running.current) return;
      running.current = true;
      setBusy(true);
      try {
        await action(...args);
        setError(null);
      } catch (e) {
        setError(toText(e));
      } finally {
        running.current = false;
        setBusy(false);
      }
    },
    [action, toText],
  );
  return { busy, error, run };
}

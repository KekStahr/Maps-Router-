import type { PlanResult } from "@maps/backend-client";
import { useCallback, useState } from "react";
import { useServices } from "../../services/services";
import { describeError, hasCode } from "./plannerErrors";
import { saveTour, type SaveInput } from "./saveTour";

/** Führt das Speichern aus und merkt sich "läuft" und die Fehlermeldung. */
export function useSaveTour(reload: () => Promise<void>, onSaved: (plan: PlanResult | undefined) => void) {
  const { supabase, gateway } = useServices();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  const run = useCallback(
    async (input: Omit<SaveInput, "supabase" | "gateway">) => {
      setBusy(true);
      setError(undefined);
      try {
        const plan = await saveTour({ ...input, supabase, gateway });
        await reload();
        onSaved(plan);
      } catch (e) {
        setError(describeError(e));
        // 409: die Liste hat sich geändert. Neu laden, der Entwurf bleibt.
        if (hasCode(e, "PT409")) await reload();
      } finally {
        setBusy(false);
      }
    },
    [supabase, gateway, reload, onSaved],
  );

  return { busy, error, run };
}

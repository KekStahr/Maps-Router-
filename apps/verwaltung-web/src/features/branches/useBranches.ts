import type { BranchRow } from "@maps/backend-client";
import { useCallback, useEffect, useState } from "react";
import { useServices } from "../../services/services";
import { sortBranches } from "./branchOf";

/** Alle Filialen der Firma, Hauptadresse zuerst. */
export function useBranches() {
  const { supabase } = useServices();
  const [branches, setBranches] = useState<readonly BranchRow[]>([]);
  const [error, setError] = useState(false);

  const reload = useCallback(async () => {
    const { data, error: failure } = await supabase.from("branches").select("id, name, address, lat, lng, created_at, company_label, icon, logo, phone");
    setError(Boolean(failure));
    if (!failure) setBranches(sortBranches(data as BranchRow[]));
  }, [supabase]);
  useEffect(() => {
    void reload();
  }, [reload]);

  return { branches, error, reload };
}

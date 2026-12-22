import { useCallback, useEffect, useState } from "react";
import type { CompanySettings } from "../../data/rows";
import { useServices } from "../../services/services";

export interface Company {
  readonly name: string | undefined;
  readonly settings: CompanySettings | undefined;
  /** Schreibt geänderte Spalten und lädt neu. Wirft bei Fehler. */
  readonly save: (change: Partial<CompanySettings>) => Promise<void>;
}

const COLUMNS =
  "name, shift_start, shift_end, break_minutes, service_minutes, parking_minutes, device_minutes, activity_retention_days, speed_camera_allowed, office_phone, tech_may_retry, tech_may_skip";

/** Die eigene Firma mit Planungsvorgaben. Die Datenbank liefert nur die eigene Zeile. */
export function useCompany(): Company {
  const { supabase } = useServices();
  const [row, setRow] = useState<(CompanySettings & { name: string; id?: string }) | undefined>();

  const load = useCallback(async () => {
    const { data } = await supabase.from("companies").select(`id, ${COLUMNS}`).limit(1).maybeSingle();
    if (data) setRow(data as typeof row);
  }, [supabase]);
  useEffect(() => {
    void load();
  }, [load]);

  const save = useCallback(
    async (change: Partial<CompanySettings>) => {
      if (!row?.id) throw new Error("Firma nicht geladen");
      const { error } = await supabase.from("companies").update(change).eq("id", row.id);
      if (error) throw error;
      await load();
    },
    [supabase, row?.id, load],
  );

  return { name: row?.name, settings: row, save };
}

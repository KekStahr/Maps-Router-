import { useCallback, useEffect, useState } from "react";
import type { Technician } from "../../data/rows";
import { useServices } from "../../services/services";

interface State {
  readonly technicians: readonly Technician[];
  readonly loading: boolean;
  readonly error: boolean;
}

/** Alle Techniker. Wird einmal geladen, bei Fehler oder nach Änderungen per `reload` neu. */
export function useTechnicians() {
  const { supabase } = useServices();
  const [state, setState] = useState<State>({ technicians: [], loading: true, error: false });

  const reload = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: false }));
    const { data, error } = await supabase
      .from("profiles")
      .select("id, display_name, phone, home_address, home_lat, home_lng, start_from, branch_id, shift_start, shift_end, break_minutes, service_minutes, end_from, end_branch_id")
      .eq("role", "techniker")
      .order("display_name");
    if (error) setState((s) => ({ ...s, loading: false, error: true }));
    else setState({ technicians: data as Technician[], loading: false, error: false });
  }, [supabase]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { ...state, reload };
}

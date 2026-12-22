import type { LatLng } from "@maps/domain";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "../../services/supabase";
import { errorText } from "../../ui/errorText";
import { dayEndTarget, type Branch, type DayEndTarget } from "./dayEndTarget";

export type DayEndTargetState =
  | { readonly status: "loading" }
  | { readonly status: "error"; readonly message: string }
  | { readonly status: "missing" }
  | { readonly status: "ready"; readonly target: DayEndTarget };

/** Ziel des Heimwegs (Heimkoordinaten aus dem Profil) oder der Filiale (aus Wahl und Filialenliste). */
export function useDayEndTarget(tourId: string, where: "home" | "branch", home: LatLng | null) {
  const [state, setState] = useState<DayEndTargetState>({ status: "loading" });

  const load = useCallback(async () => {
    setState({ status: "loading" });
    try {
      if (where === "home") {
        const target = dayEndTarget({ choice: "nach-hause", branchId: null, branches: [], home });
        return setState(target ? { status: "ready", target } : { status: "missing" });
      }
      const [choice, branches] = await Promise.all([
        supabase.from("tour_day_end").select("branch_id").eq("tour_id", tourId).maybeSingle(),
        supabase.from("branches").select("id, name, lat, lng"),
      ]);
      if (choice.error) throw choice.error;
      if (branches.error) throw branches.error;
      const target = dayEndTarget({
        choice: "filiale",
        branchId: choice.data?.branch_id ?? null,
        branches: branches.data as Branch[],
        home: null,
      });
      setState(target ? { status: "ready", target } : { status: "missing" });
    } catch (e) {
      setState({ status: "error", message: errorText(e) });
    }
  }, [tourId, where, home]);

  useEffect(() => {
    void load();
  }, [load]);
  return { state, retry: load };
}

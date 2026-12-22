import { useCallback, useEffect, useState } from "react";
import { supabase } from "../../services/supabase";
import { errorText } from "../../ui/errorText";
import { companyAllowsCameras, loadCameras, readCameraSwitch } from "../speed-cameras/cameraAccess";
import { parseStartFrom, type StartFrom } from "./settingsLogic";

export interface SettingsData {
  readonly homeAddress: string | null;
  readonly startFrom: StartFrom;
  readonly branchName: string | null;
  readonly camerasAllowed: boolean;
  /** `false`: keine Adresse gesetzt oder Laden fehlgeschlagen. */
  readonly camerasAvailable: boolean;
  readonly cameraSwitch: boolean;
}

type State = { readonly status: "loading" } | { readonly status: "error"; readonly message: string } | { readonly status: "ready"; readonly data: SettingsData };

/** Lädt, was die Einstellungen zeigen (eigene Zeile in profiles, eigene Filiale, Büro-Erlaubnis, Blitzerdaten). */
export function useSettingsData(userId: string) {
  const [state, setState] = useState<State>({ status: "loading" });

  const load = useCallback(async () => {
    setState({ status: "loading" });
    try {
      const { data: profile, error } = await supabase
        .from("profiles")
        .select("home_address, start_from, branch_id")
        .eq("id", userId)
        .maybeSingle();
      if (error) throw error;
      const p = profile as { home_address?: string | null; start_from?: string | null; branch_id?: string | null } | null;
      const [branch, camerasAllowed, cameraSwitch, camerasAvailable] = await Promise.all([
        // Ohne eigene Filiale gilt die Hauptadresse der Firma (erste Filiale, wie im Büro).
        p?.branch_id
          ? supabase.from("branches").select("name").eq("id", p.branch_id).maybeSingle()
          : supabase.from("branches").select("name").order("created_at").order("id").limit(1).maybeSingle(),
        companyAllowsCameras(),
        readCameraSwitch(),
        loadCameras().then(
          () => true,
          () => false,
        ),
      ]);
      setState({
        status: "ready",
        data: {
          homeAddress: p?.home_address ?? null,
          startFrom: parseStartFrom(p?.start_from),
          branchName: (branch?.data as { name?: string } | null | undefined)?.name ?? null,
          camerasAllowed,
          camerasAvailable,
          cameraSwitch,
        },
      });
    } catch (e) {
      setState({ status: "error", message: errorText(e) });
    }
  }, [userId]);

  useEffect(() => {
    void load();
  }, [load]);

  return { state, reload: load };
}

import { useCallback, useEffect, useState } from "react";
import { useServices } from "../../services/services";

export interface OwnProfile {
  readonly role: string;
  readonly display_name: string;
}

export type ProfileState =
  | { readonly status: "loading" }
  | { readonly status: "error" }
  | { readonly status: "ready"; readonly profile: OwnProfile | null };

/** Eigene Zeile in `profiles`. `null` = kein Profil (dann darf die Person nichts sehen). */
export function useProfile(userId: string | undefined) {
  const { supabase } = useServices();
  const [state, setState] = useState<ProfileState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (userId === undefined) return;
    let alive = true;
    setState({ status: "loading" });
    void supabase
      .from("profiles")
      .select("role, display_name")
      .eq("id", userId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!alive) return;
        setState(error ? { status: "error" } : { status: "ready", profile: data as OwnProfile | null });
      });
    return () => {
      alive = false;
    };
  }, [supabase, userId, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return { state, retry };
}

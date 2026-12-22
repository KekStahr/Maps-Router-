import type { Session } from "@supabase/supabase-js";
import { useCallback, useEffect, useState } from "react";
import { stopSharing } from "../live-position/sharing";
import { supabase } from "../../services/supabase";
import type { ProfileState } from "./decideAuthScreen";

export interface Profile {
  readonly id: string;
  readonly role: string;
  readonly home: { readonly lat: number; readonly lng: number } | null;
  /** Wann der Standort-Hinweis bestätigt wurde; `null` = noch nicht. */
  readonly locationNoticeAt: string | null;
}

/** Angemeldete Sitzung (bleibt nach App-Neustart erhalten) und eigenes Profil. */
export function useAuth() {
  const [session, setSession] = useState<Session | null>(null);
  const [sessionLoaded, setSessionLoaded] = useState(false);
  const [profile, setProfile] = useState<Profile | "loading" | "error" | "none">("loading");

  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setSessionLoaded(true);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  const userId = session?.user.id;
  const loadProfile = useCallback(async () => {
    if (!userId) return;
    setProfile("loading");
    // RLS: gelesen wird nur das eigene Profil.
    const { data, error } = await supabase
      .from("profiles")
      .select("id, role, home_lat, home_lng, location_notice_at")
      .eq("id", userId)
      .maybeSingle();
    if (error) return setProfile("error");
    if (!data) return setProfile("none");
    const home = data.home_lat !== null && data.home_lng !== null ? { lat: data.home_lat, lng: data.home_lng } : null;
    setProfile({ id: data.id, role: data.role, home, locationNoticeAt: data.location_notice_at });
  }, [userId]);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  /** Erst die Position ausschalten (Zeile bleibt, Koordinaten werden leer), dann abmelden. */
  const signOut = useCallback(async () => {
    await stopSharing(true);
    await supabase.auth.signOut();
  }, []);

  /** Hinweis zur Kenntnis genommen (die Datenbank hält die Zeit fest). */
  const confirmNotice = useCallback(async () => {
    const { error } = await supabase.rpc("confirm_location_notice");
    if (error) throw error;
    setProfile((p) => (typeof p === "string" ? p : { ...p, locationNoticeAt: new Date().toISOString() }));
  }, []);

  const profileState: ProfileState = typeof profile === "string" ? profile : { role: profile.role };
  return { session, sessionLoaded, profile, profileState, loadProfile, signOut, confirmNotice };
}

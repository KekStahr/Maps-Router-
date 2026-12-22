import type { Session } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { openedFromPasswordLink } from "../../services/inviteLink";
import { useServices } from "../../services/services";

/**
 * `session`: undefined = lädt, null = nicht angemeldet.
 * `passwordPending`: Einladungs- oder Passwort-vergessen-Link, Passwort muss erst festgelegt werden.
 */
export function useSession() {
  const { supabase } = useServices();
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [passwordPending, setPasswordPending] = useState(openedFromPasswordLink);
  const [passwordSet, setPasswordSet] = useState(false);

  useEffect(() => {
    // Im Callback nur Zustand setzen, nie andere supabase-Aufrufe abwarten (Deadlock-Gefahr).
    const { data } = supabase.auth.onAuthStateChange((event, next) => {
      setSession(next);
      if (event === "PASSWORD_RECOVERY") setPasswordPending(true);
      if (event === "SIGNED_OUT") {
        setPasswordPending(false);
        setPasswordSet(false);
      }
    });
    return () => data.subscription.unsubscribe();
  }, [supabase]);

  const finishPassword = () => {
    setPasswordPending(false);
    setPasswordSet(true);
  };
  return { session, passwordPending, passwordSet, finishPassword };
}

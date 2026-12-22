import type { ReactNode } from "react";
import { useServices } from "../../services/services";
import { LoginForm } from "./LoginForm";
import { SetPassword } from "./SetPassword";
import { useProfile } from "./useProfile";
import { useSession } from "./useSession";

export interface SignedIn {
  readonly userName: string;
  readonly signOut: () => void;
}

function Notice({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <main className="center-page">
      <div className="auth-form">
        <h1>{title}</h1>
        <p>{text}</p>
        {children}
      </div>
    </main>
  );
}

/** Zeigt Anmeldung, Passwort festlegen oder, nur für Verwaltung, die App. */
export function AuthGate({ children }: { children: (info: SignedIn) => ReactNode }) {
  const { supabase } = useServices();
  const { session, passwordPending, passwordSet, finishPassword } = useSession();
  const { state, retry } = useProfile(session?.user.id);
  const signOut = () => void supabase.auth.signOut();
  const signOutButton = (
    <button type="button" className="btn" onClick={signOut}>
      Abmelden
    </button>
  );

  if (session === undefined) return <p className="page-note">Wird geladen.</p>;
  if (session === null) return <LoginForm />;
  if (passwordPending) return <SetPassword onDone={finishPassword} />;
  if (state.status === "loading") return <p className="page-note">Wird geladen.</p>;
  if (state.status === "error") {
    return (
      <Notice title="Das hat nicht geklappt" text="Dein Profil konnte nicht geladen werden.">
        <button type="button" className="btn primary" onClick={retry}>
          Noch einmal versuchen
        </button>
        {signOutButton}
      </Notice>
    );
  }
  const { profile } = state;
  if (profile?.role === "verwaltung") return <>{children({ userName: profile.display_name, signOut })}</>;
  if (profile?.role === "techniker" && passwordSet) {
    return (
      <Notice title="Fertig" text="Melde dich jetzt in der Techniker-App an.">
        {signOutButton}
      </Notice>
    );
  }
  return (
    <Notice
      title="Kein Zugang"
      text={
        profile
          ? "Dieser Zugang gehört zur Techniker-App. Hier im Büro-Bereich gibt es für ihn nichts zu sehen."
          : "Für diese Anmeldung gibt es kein Profil. Bitte bei der Verwaltung melden."
      }
    >
      {signOutButton}
    </Notice>
  );
}

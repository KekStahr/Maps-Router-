import { useState, type FormEvent } from "react";
import { useServices } from "../../services/services";
import { LegalFooter } from "../legal/LegalFooter";

/** Anmelden, oder (zweiter Modus) einen Link zum Zurücksetzen des Passworts anfordern. */
export function LoginForm() {
  const { supabase } = useServices();
  const [mode, setMode] = useState<"login" | "reset">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string>();
  const [failed, setFailed] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage(undefined);
    if (mode === "login") {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) {
        setFailed(true);
        setMessage(
          error.status === 400
            ? "E-Mail oder Passwort stimmt nicht."
            : "Die Anmeldung hat nicht geklappt. Bitte noch einmal versuchen.",
        );
      }
    } else {
      await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: window.location.origin });
      // Immer dieselbe Antwort: so lässt sich nicht herausfinden, wer ein Konto hat.
      setFailed(false);
      setMessage("Wenn es zu dieser Adresse ein Konto gibt, kommt gleich eine E-Mail mit einem Link.");
    }
    setBusy(false);
  }

  const login = mode === "login";
  return (
    <main className="center-page">
      <form className="auth-form" onSubmit={submit}>
        <h1>{login ? "Anmelden" : "Passwort vergessen"}</h1>
        <label>
          E-Mail
          <input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        {login && (
          <label>
            Passwort
            <input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
        )}
        {message && (
          <p role={failed ? "alert" : "status"} className={failed ? "error-text" : "hint"}>
            {message}
          </p>
        )}
        <button type="submit" className="btn primary" disabled={busy}>
          {login ? "Anmelden" : "Link anfordern"}
        </button>
        <button
          type="button"
          className="btn link"
          onClick={() => {
            setMode(login ? "reset" : "login");
            setMessage(undefined);
          }}
        >
          {login ? "Passwort vergessen" : "Zurück zur Anmeldung"}
        </button>
      </form>
      <LegalFooter />
    </main>
  );
}

import { useState, type FormEvent } from "react";
import { useServices } from "../../services/services";

export const MIN_PASSWORD_LENGTH = 10;

/** Für Einladungs- und Passwort-vergessen-Links: Passwort festlegen, bevor irgendetwas anderes passiert. */
export function SetPassword({ onDone }: { onDone: () => void }) {
  const { supabase } = useServices();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`Das Passwort braucht mindestens ${MIN_PASSWORD_LENGTH} Zeichen.`);
      return;
    }
    setBusy(true);
    setError(undefined);
    const { error: failure } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (failure) setError("Das Passwort konnte nicht gespeichert werden. Bitte ein anderes versuchen.");
    else onDone();
  }

  return (
    <main className="center-page">
      <form className="auth-form" onSubmit={submit}>
        <h1>Passwort festlegen</h1>
        <label>
          Neues Passwort
          <input
            type="password"
            autoComplete="new-password"
            required
            minLength={MIN_PASSWORD_LENGTH}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <p className="hint">Mindestens {MIN_PASSWORD_LENGTH} Zeichen.</p>
        {error && <p role="alert" className="error-text">{error}</p>}
        <button type="submit" className="btn primary" disabled={busy}>
          Passwort speichern
        </button>
      </form>
    </main>
  );
}

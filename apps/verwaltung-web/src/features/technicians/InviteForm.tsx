import { useState, type FormEvent } from "react";
import { useServices } from "../../services/services";
import { inviteEmployee } from "./inviteEmployee";

/** "Mitarbeiter einladen": legt den Zugang an und zeigt den Link, den die Verwaltung selbst weitergibt. */
export function InviteForm({ onInvited }: { onInvited: () => void }) {
  const { supabase } = useServices();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"techniker" | "verwaltung">("techniker");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [result, setResult] = useState<{ name: string; link: string }>();
  const [copied, setCopied] = useState<"yes" | "failed">();

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(undefined);
    setCopied(undefined);
    try {
      const link = await inviteEmployee(supabase, { email: email.trim(), displayName: displayName.trim(), role, phone: phone.trim() });
      setResult({ name: displayName.trim(), link });
      setDisplayName("");
      setEmail("");
      setPhone("");
      onInvited();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Die Einladung hat nicht geklappt.");
    }
    setBusy(false);
  }

  async function copy(link: string) {
    try {
      await navigator.clipboard.writeText(link);
      setCopied("yes");
    } catch {
      setCopied("failed");
    }
  }

  return (
    <div className="sheet-stack">
      <form className="mini-form" onSubmit={submit}>
        <div className="field-pair">
          <label>
            Name
            <input required value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
          </label>
          <label>
            Rolle
            <select value={role} onChange={(e) => setRole(e.target.value === "verwaltung" ? "verwaltung" : "techniker")}>
              <option value="techniker">Techniker</option>
              <option value="verwaltung">Verwaltung</option>
            </select>
          </label>
        </div>
        <div className="field-pair">
          <label>
            E-Mail
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label>
            Telefon (freiwillig)
            <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </label>
        </div>
        {error && <p role="alert" className="error-text">{error}</p>}
        <div className="row-actions">
          <button type="submit" className="btn primary" disabled={busy}>{busy ? "Wird angelegt" : "Einladungslink erstellen"}</button>
        </div>
      </form>
      {result && (
        <div className="invite-result" role="status">
          <p>
            <strong>{result.name}</strong> ist angelegt. Schick den Link per WhatsApp oder SMS. Er gilt einmal.
          </p>
          <input readOnly value={result.link} aria-label="Einladungslink" onFocus={(e) => e.currentTarget.select()} />
          <div className="row-actions">
            <button type="button" className="btn small primary" onClick={() => void copy(result.link)}>Link kopieren</button>
            {copied === "yes" && <span className="hint">Kopiert.</span>}
            {copied === "failed" && <span className="error-text">Kopieren hat nicht geklappt. Markiere den Link und kopiere ihn von Hand.</span>}
          </div>
        </div>
      )}
    </div>
  );
}

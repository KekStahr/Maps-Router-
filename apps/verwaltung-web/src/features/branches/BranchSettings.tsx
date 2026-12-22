import type { BranchRow } from "@maps/backend-client";
import type { AddressSuggestion } from "@maps/domain";
import { useState, type FormEvent } from "react";
import { useServices } from "../../services/services";
import { AddressCombobox } from "../route-planner/AddressCombobox";

interface Props {
  readonly branches: readonly BranchRow[];
  readonly loadFailed: boolean;
  readonly onChanged: () => Promise<void>;
}

const FAILED = "Das Speichern hat nicht geklappt. Bitte noch einmal versuchen.";

/** Bearbeiten oder Anlegen: Name und Adresse (Suche über das Gateway). Ohne neue Adresse bleibt die alte. */
function BranchForm({ branch, onDone, onChanged }: { branch?: BranchRow; onDone: () => void; onChanged: () => Promise<void> }) {
  const { supabase } = useServices();
  const [name, setName] = useState(branch?.name ?? "");
  const [address, setAddress] = useState<AddressSuggestion>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const shown = address?.label ?? branch?.address;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!shown || !name.trim()) return setError("Trage einen Namen ein und wähle eine Adresse aus der Liste.");
    setBusy(true);
    setError(undefined);
    const fields = {
      name: name.trim(),
      ...(address && { address: address.label, lat: address.position.lat, lng: address.position.lng }),
    };
    const { error: failure } = branch
      ? await supabase.from("branches").update(fields).eq("id", branch.id)
      : await supabase.from("branches").insert(fields);
    setBusy(false);
    if (failure) return setError(FAILED);
    await onChanged();
    onDone();
  }

  return (
    <form className="mini-form" onSubmit={(e) => void submit(e)}>
      <label>
        Name
        <input required value={name} placeholder="z. B. Filiale Bonn" onChange={(e) => setName(e.target.value)} />
      </label>
      <AddressCombobox label="Adresse suchen" near={undefined} onPick={setAddress} disabled={busy} />
      <p className="hint">Adresse: {shown ?? "noch keine gewählt"}</p>
      {error && <p role="alert" className="error-text">{error}</p>}
      <div className="row-actions">
        <button type="submit" className="btn primary small" disabled={busy}>Speichern</button>
        <button type="button" className="btn small" disabled={busy} onClick={onDone}>Abbrechen</button>
      </div>
    </form>
  );
}

/** "Firmenadresse": die erste ist die Hauptadresse, weitere Filialen lassen sich anlegen, ändern und entfernen. */
export function BranchSettings({ branches, loadFailed, onChanged }: Props) {
  const { supabase } = useServices();
  const [editing, setEditing] = useState<string | "new">();
  const [removing, setRemoving] = useState<string>();
  const [error, setError] = useState<string>();

  async function remove(id: string) {
    setError(undefined);
    const { error: failure } = await supabase.from("branches").delete().eq("id", id);
    if (failure) return setError("Das Entfernen hat nicht geklappt. Bitte noch einmal versuchen.");
    setRemoving(undefined);
    await onChanged();
  }

  return (
    <section className="sheet-stack" aria-labelledby="branches-title">
      <h3 id="branches-title" className="sheet-heading">Firmenadresse</h3>
      <p className="hint">
        Die erste Adresse ist die Hauptadresse. Techniker starten dort, wenn sie nicht von zu Hause aus losfahren. Weitere Filialen wählst du beim Techniker.
      </p>
      {loadFailed && <p role="alert" className="error-text">Die Adressen konnten nicht geladen werden.</p>}
      {error && <p role="alert" className="error-text">{error}</p>}
      {!loadFailed && branches.length === 0 && editing !== "new" && <p className="empty">Noch keine Adresse. Ohne Hauptadresse fehlt der Startpunkt der Touren.</p>}
      <ul className="branch-list">
        {branches.map((b, i) =>
          editing === b.id ? (
            <li key={b.id}>
              <BranchForm branch={b} onDone={() => setEditing(undefined)} onChanged={onChanged} />
            </li>
          ) : (
            <li key={b.id}>
              <span className="branch-text">
                <strong>{b.name}{i === 0 && <span className="badge"> Hauptadresse</span>}</strong>
                <span>{b.address}</span>
              </span>
              <span className="row-actions">
                <button type="button" className="btn small" aria-label={`${b.name} ändern`} onClick={() => setEditing(b.id)}>Ändern</button>
                {branches.length > 1 && (
                  <button type="button" className="btn small danger" aria-label={`${b.name} entfernen`} onClick={() => setRemoving(b.id)}>Entfernen</button>
                )}
              </span>
              {removing === b.id && (
                <div role="alertdialog" aria-label="Entfernen bestätigen" className="confirm">
                  <p>
                    {b.name} wirklich entfernen?{i === 0 ? " Die nächste Adresse wird zur Hauptadresse." : ""} Techniker mit dieser Filiale starten danach an der Hauptadresse.
                  </p>
                  <div className="row-actions">
                    <button type="button" className="btn small danger-fill" onClick={() => void remove(b.id)}>Ja, entfernen</button>
                    <button type="button" className="btn small" onClick={() => setRemoving(undefined)}>Abbrechen</button>
                  </div>
                </div>
              )}
            </li>
          ),
        )}
      </ul>
      {editing === "new" ? (
        <BranchForm onDone={() => setEditing(undefined)} onChanged={onChanged} />
      ) : (
        <div className="row-actions">
          <button type="button" className="btn small" onClick={() => setEditing("new")}>
            {branches.length === 0 ? "Hauptadresse anlegen" : "Filiale hinzufügen"}
          </button>
        </div>
      )}
    </section>
  );
}

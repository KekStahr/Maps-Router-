import type { BranchIcon, BranchRow } from "@maps/backend-client";
import type { AddressSuggestion } from "@maps/domain";
import { useRef, useState, type FormEvent } from "react";
import { useServices } from "../../services/services";
import { AddressCombobox } from "../route-planner/AddressCombobox";
import { BranchIconView } from "./BranchIconView";
import { BRANCH_ICONS, iconOf } from "./branchIcons";
import { isValidLogo, LogoError, logoFromFile } from "./logo";
import { branchFields, phoneValue, PHONE_INVALID } from "../settings/settingsForm";

interface Props {
  readonly branches: readonly BranchRow[];
  readonly loadFailed: boolean;
  readonly onChanged: () => Promise<void>;
}

const FAILED = "Das Speichern hat nicht geklappt. Bitte noch einmal versuchen.";

/** Symbol-Vorlagen oder ein eigenes kleines Logo (wird im Browser auf 96 x 96 verkleinert). */
function SymbolPicker({ icon, logo, onIcon, onLogo, disabled }: { icon: BranchIcon; logo: string | null; onIcon: (i: BranchIcon) => void; onLogo: (l: string | null) => void; disabled: boolean }) {
  const [problem, setProblem] = useState<string>();
  const file = useRef<HTMLInputElement>(null);
  async function pick(file: File | undefined) {
    if (!file) return;
    setProblem(undefined);
    try {
      onLogo(await logoFromFile(file));
    } catch (e) {
      setProblem(e instanceof LogoError ? e.message : "Das Bild konnte nicht gelesen werden.");
    }
  }
  return (
    <fieldset className="shift-fields symbol-picker">
      <legend>Symbol auf der Karte</legend>
      <div className="symbol-options" role="radiogroup" aria-label="Symbol">
        {BRANCH_ICONS.map((i) => (
          <button key={i.id} type="button" role="radio" aria-checked={!logo && icon === i.id} aria-label={i.label} title={i.label} disabled={disabled} onClick={() => { onLogo(null); onIcon(i.id); }}>
            <BranchIconView icon={i.id} />
            <span>{i.label}</span>
          </button>
        ))}
      </div>
      <div className="logo-row">
        <button type="button" className="btn small" disabled={disabled} onClick={() => file.current?.click()}>
          {logo ? "Anderes Logo wählen" : "Eigenes Logo hochladen"}
        </button>
        <input ref={file} type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden disabled={disabled} onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ""; }} />
        {logo && isValidLogo(logo) && (
          <>
            <img src={logo} alt="Vorschau des Logos" width={32} height={32} className="branch-logo" />
            <button type="button" className="btn small" onClick={() => onLogo(null)}>Logo entfernen</button>
          </>
        )}
      </div>
      <p className="hint">Das Logo wird klein gerechnet (höchstens 96 x 96 Pixel), damit es kaum Speicher braucht.</p>
      {problem && <p role="alert" className="error-text">{problem}</p>}
    </fieldset>
  );
}

/** Bearbeiten oder Anlegen: Name, Gesellschaft, Symbol oder Logo und Adresse. Ohne neue Adresse bleibt die alte. */
function BranchForm({ branch, onDone, onChanged }: { branch?: BranchRow; onDone: () => void; onChanged: () => Promise<void> }) {
  const { supabase } = useServices();
  const [name, setName] = useState(branch?.name ?? "");
  const [companyLabel, setCompanyLabel] = useState(branch?.company_label ?? "");
  const [icon, setIcon] = useState<BranchIcon>(iconOf(branch?.icon));
  const [logo, setLogo] = useState<string | null>(branch?.logo ?? null);
  const [address, setAddress] = useState<AddressSuggestion>();
  const [phone, setPhone] = useState(branch?.phone ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const shown = address?.label ?? branch?.address;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!shown || !name.trim()) return setError("Trage einen Namen ein und wähle eine Adresse aus der Liste.");
    const phoneNumber = phoneValue(phone);
    if (phoneNumber === undefined) return setError(PHONE_INVALID);
    setBusy(true);
    setError(undefined);
    const fields = branchFields({ name, companyLabel, icon, logo, phone: phoneNumber, address });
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
      <label>
        Gesellschaft / Tochterunternehmen (optional)
        <input value={companyLabel} maxLength={80} placeholder="z. B. Müller Service GmbH" onChange={(e) => setCompanyLabel(e.target.value)} />
      </label>
      <label>
        Telefon (optional)
        <input type="tel" value={phone} maxLength={40} placeholder="z. B. 0228 123456" onChange={(e) => setPhone(e.target.value)} />
      </label>
      <SymbolPicker icon={icon} logo={logo} onIcon={setIcon} onLogo={setLogo} disabled={busy} />
      <AddressCombobox label="Adresse" near={undefined} onPick={setAddress} disabled={busy} keepLabel initial={branch?.address ?? ""} />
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
                <strong><BranchIconView icon={b.icon} logo={b.logo} size={18} /> {b.name}{i === 0 && <span className="badge"> Hauptadresse</span>}</strong>
                {b.company_label && <span>{b.company_label}</span>}
                {b.phone && <span>Telefon {b.phone}</span>}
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

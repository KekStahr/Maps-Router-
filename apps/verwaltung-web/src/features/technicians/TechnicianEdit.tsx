import type { BranchRow, StartFrom } from "@maps/backend-client";
import type { AddressSuggestion } from "@maps/domain";
import { useState, type FormEvent } from "react";
import type { CompanySettings, Technician } from "../../data/rows";
import { useServices } from "../../services/services";
import { branchOf } from "../branches/branchOf";
import { AddressCombobox } from "../route-planner/AddressCombobox";
import { hhmm, shiftOf } from "../schedule/shiftTimes";

interface Props {
  readonly technician: Technician;
  readonly company: CompanySettings | undefined;
  readonly branches: readonly BranchRow[];
  /** "Route planen" neben "Bearbeiten": öffnet das Menü beim Planer. */
  readonly onPlan: () => void;
  readonly onChanged: () => void;
  readonly onRemoved: () => void;
}

const FAILED = "Das hat nicht geklappt. Bitte noch einmal versuchen.";
const SHIFT_INVALID = "Trage Schichtbeginn und Schichtende ein, und der Beginn muss vor dem Ende liegen. Oder lass beides leer.";

/** Name, Telefon, Zuhause, Firma/Filiale, Tagesstart und eigene Schicht ändern, oder den Mitarbeiter entfernen (mit Rückfrage). */
export function TechnicianEdit({ technician, company, branches, onPlan, onChanged, onRemoved }: Props) {
  const { supabase } = useServices();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(technician.display_name);
  const [phone, setPhone] = useState(technician.phone ?? "");
  const [home, setHome] = useState<AddressSuggestion | null | undefined>(undefined);
  const [startFrom, setStartFrom] = useState<StartFrom>(technician.start_from);
  // "" = Hauptadresse (branch_id leer)
  const [branchId, setBranchId] = useState(technician.branch_id ?? "");
  const [shiftStart, setShiftStart] = useState(technician.shift_start ? hhmm(technician.shift_start) : "");
  const [shiftEnd, setShiftEnd] = useState(technician.shift_end ? hhmm(technician.shift_end) : "");
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  const homeLabel = home === undefined ? technician.home_address : (home?.label ?? null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    // Beide Zeiten oder keine: leer heißt Vorgabe der Firma.
    const bothEmpty = shiftStart === "" && shiftEnd === "";
    if (!bothEmpty && (shiftStart === "" || shiftEnd === "" || shiftStart >= shiftEnd)) return setError(SHIFT_INVALID);
    setBusy(true);
    setError(undefined);
    const { error: failure } = await supabase
      .from("profiles")
      .update({
        display_name: name.trim(),
        phone: phone.trim() || null,
        shift_start: bothEmpty ? null : shiftStart,
        shift_end: bothEmpty ? null : shiftEnd,
        start_from: startFrom,
        branch_id: branchId || null,
        ...(home !== undefined && {
          home_address: home?.label ?? null,
          home_lat: home?.position.lat ?? null,
          home_lng: home?.position.lng ?? null,
        }),
      })
      .eq("id", technician.id);
    setBusy(false);
    if (failure) return setError(FAILED);
    setOpen(false);
    onChanged();
  }

  async function remove() {
    setBusy(true);
    const { error: failure } = await supabase.from("profiles").delete().eq("id", technician.id);
    setBusy(false);
    if (failure) return setError(FAILED);
    onRemoved();
  }

  if (!open) {
    return (
      <div className="row-actions">
        <button type="button" className="btn small primary" onClick={onPlan}>Route planen</button>
        <button type="button" className="btn small" onClick={() => setOpen(true)}>Bearbeiten</button>
      </div>
    );
  }
  return (
    <form className="mini-form" onSubmit={submit}>
      <label>
        Name
        <input required value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label>
        Telefon
        <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
      </label>
      <fieldset className="shift-fields">
        <legend>Eigene Schicht</legend>
        <div className="field-pair">
          <label>
            Beginn
            <input type="time" value={shiftStart} onChange={(e) => setShiftStart(e.target.value)} />
          </label>
          <label>
            Ende
            <input type="time" value={shiftEnd} onChange={(e) => setShiftEnd(e.target.value)} />
          </label>
        </div>
        <p className="hint">
          Leer lassen heißt Firmenvorgabe{company ? ` (${shiftOf({ shift_start: null, shift_end: null }, company).start} bis ${shiftOf({ shift_start: null, shift_end: null }, company).end} Uhr)` : ""}.
        </p>
      </fieldset>
      <fieldset className="address-group">
        <legend>Zuhause</legend>
        <AddressCombobox label="Adresse suchen" near={undefined} onPick={setHome} disabled={busy} />
        <p className="hint">
          Zuhause: {homeLabel ?? "keine"}
          {homeLabel && (
            <>
              {" "}
              <button type="button" className="btn link" onClick={() => setHome(null)}>Löschen</button>
            </>
          )}
        </p>
        <p className="hint">Privat: Diese Adresse sehen nur das Büro und der Techniker selbst.</p>
      </fieldset>
      <fieldset className="address-group">
        <legend>Firma / Filiale</legend>
        <label>
          Standort
          <select value={branchId} onChange={(e) => setBranchId(e.target.value)} disabled={busy || branches.length === 0}>
            {branches.map((b, i) => (
              <option key={b.id} value={i === 0 ? "" : b.id}>{i === 0 ? `${b.name} (Hauptadresse)` : b.name}</option>
            ))}
          </select>
        </label>
        <p className="hint">
          {branches.length === 0 ? "Lege unter Einstellungen zuerst die Firmenadresse an." : branchOf({ branch_id: branchId || null }, branches)?.address}
        </p>
      </fieldset>
      <div className="planner-mode">
        <span id="start-label" className="hint">Tagesstart</span>
        <div className="segmented" role="group" aria-labelledby="start-label">
          <button type="button" aria-pressed={startFrom === "zuhause"} onClick={() => setStartFrom("zuhause")}>Zuhause</button>
          <button type="button" aria-pressed={startFrom === "firma"} onClick={() => setStartFrom("firma")}>Firma</button>
        </div>
      </div>
      {startFrom === "zuhause" && !homeLabel && <p className="hint">Ohne Zuhause-Adresse startet die Tour an der Firma.</p>}
      {error && <p role="alert" className="error-text">{error}</p>}
      <div className="row-actions">
        <button type="submit" className="btn primary small" disabled={busy}>Speichern</button>
        <button type="button" className="btn small" disabled={busy} onClick={() => setOpen(false)}>Abbrechen</button>
        {!confirmRemove && (
          <button type="button" className="btn small danger" disabled={busy} onClick={() => setConfirmRemove(true)}>Entfernen</button>
        )}
      </div>
      {confirmRemove && (
        <div role="alertdialog" aria-label="Entfernen bestätigen" className="confirm">
          <p>{technician.display_name} wirklich entfernen? Die Touren dieses Mitarbeiters werden mit gelöscht.</p>
          <div className="row-actions">
            <button type="button" className="btn small danger-fill" disabled={busy} onClick={() => void remove()}>Ja, entfernen</button>
            <button type="button" className="btn small" disabled={busy} onClick={() => setConfirmRemove(false)}>Abbrechen</button>
          </div>
        </div>
      )}
    </form>
  );
}

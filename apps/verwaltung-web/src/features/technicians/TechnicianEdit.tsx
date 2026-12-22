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
const MINUTES_INVALID = "Pause (0 bis 120) und Einsatz (5 bis 480) sind Minuten als ganze Zahl. Oder lass sie leer.";
const INVALID = Symbol("ungültig");

/** Leer = Firmenvorgabe (null); sonst eine ganze Zahl im Bereich, sonst ungültig. */
function parseOptional(text: string, min: number, max: number): number | null | typeof INVALID {
  if (text.trim() === "") return null;
  const n = Number(text);
  return Number.isInteger(n) && n >= min && n <= max ? n : INVALID;
}

const SHIFT_INVALID = "Trage Schichtbeginn und Schichtende ein, und der Beginn muss vor dem Ende liegen. Oder lass beides leer.";

/** Name, Telefon, Zuhause, Filiale, Tagesstart und -ende, eigene Schicht, Pause und Einsatzdauer ändern, oder den Mitarbeiter entfernen (mit Rückfrage). */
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
  const [breakMin, setBreakMin] = useState(technician.break_minutes?.toString() ?? "");
  const [serviceMin, setServiceMin] = useState(technician.service_minutes?.toString() ?? "");
  const [endFrom, setEndFrom] = useState<StartFrom>(technician.end_from);
  const [endBranchId, setEndBranchId] = useState(technician.end_branch_id ?? "");
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  const homeLabel = home === undefined ? technician.home_address : (home?.label ?? null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    // Beide Zeiten oder keine: leer heißt Vorgabe der Firma.
    const bothEmpty = shiftStart === "" && shiftEnd === "";
    if (!bothEmpty && (shiftStart === "" || shiftEnd === "" || shiftStart >= shiftEnd)) return setError(SHIFT_INVALID);
    const breakValue = parseOptional(breakMin, 0, 120);
    const serviceValue = parseOptional(serviceMin, 5, 480);
    if (breakValue === INVALID || serviceValue === INVALID) return setError(MINUTES_INVALID);
    setBusy(true);
    setError(undefined);
    const { error: failure } = await supabase
      .from("profiles")
      .update({
        display_name: name.trim(),
        phone: phone.trim() || null,
        shift_start: bothEmpty ? null : shiftStart,
        shift_end: bothEmpty ? null : shiftEnd,
        break_minutes: breakValue,
        service_minutes: serviceValue,
        start_from: startFrom,
        end_from: endFrom,
        end_branch_id: endBranchId || null,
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
        <legend>Eigene Arbeitszeiten</legend>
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
        <div className="field-pair">
          <label>
            Pause (min)
            <input type="number" min={0} max={120} inputMode="numeric" placeholder={company ? String(company.break_minutes) : ""} value={breakMin} onChange={(e) => setBreakMin(e.target.value)} />
          </label>
          <label>
            Einsatz (min)
            <input type="number" min={5} max={480} inputMode="numeric" placeholder={company ? String(company.service_minutes) : ""} value={serviceMin} onChange={(e) => setServiceMin(e.target.value)} />
          </label>
        </div>
        <p className="hint">
          Leer lassen heißt Firmenvorgabe{company ? ` (${shiftOf({ shift_start: null, shift_end: null }, company).start} bis ${shiftOf({ shift_start: null, shift_end: null }, company).end} Uhr)` : ""}.
        </p>
      </fieldset>
      <fieldset className="address-group">
        <legend>Zuhause</legend>
        <AddressCombobox label="Adresse suchen" near={undefined} onPick={setHome} disabled={busy} keepLabel initial={technician.home_address ?? ""} />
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
          Start-Filiale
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
      <div className="planner-mode">
        <span id="end-label" className="hint">Tagesende</span>
        <div className="segmented" role="group" aria-labelledby="end-label">
          <button type="button" aria-pressed={endFrom === "zuhause"} onClick={() => setEndFrom("zuhause")}>Zuhause</button>
          <button type="button" aria-pressed={endFrom === "firma"} onClick={() => setEndFrom("firma")}>Firma</button>
        </div>
      </div>
      {endFrom === "firma" && (
        <label>
          Ende-Filiale
          <select value={endBranchId} onChange={(e) => setEndBranchId(e.target.value)} disabled={busy || branches.length === 0}>
            {branches.map((b, i) => (
              <option key={b.id} value={i === 0 ? "" : b.id}>{i === 0 ? `${b.name} (Hauptadresse)` : b.name}</option>
            ))}
          </select>
        </label>
      )}
      <p className="hint">Start und Ende sind die Vorgabe für neue Touren. Ein Springer startet in einer Filiale und endet in einer anderen. In der Routenplanung lässt sich beides pro Tour ändern.</p>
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

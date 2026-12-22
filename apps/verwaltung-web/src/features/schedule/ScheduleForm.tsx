import { useState, type FormEvent } from "react";
import type { CompanySettings } from "../../data/rows";
import type { Company } from "../technicians/useCompany";
import { hhmm } from "./shiftTimes";

const FAILED = "Das Speichern hat nicht geklappt. Bitte noch einmal versuchen.";

function Form({ settings, save }: { settings: CompanySettings; save: Company["save"] }) {
  const [shiftStart, setShiftStart] = useState(hhmm(settings.shift_start));
  const [shiftEnd, setShiftEnd] = useState(hhmm(settings.shift_end));
  const [breakMin, setBreakMin] = useState(String(settings.break_minutes));
  const [parking, setParking] = useState(String(settings.parking_minutes));
  const [service, setService] = useState(String(settings.service_minutes));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string }>();

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (shiftStart >= shiftEnd) return setMessage({ ok: false, text: "Der Schichtbeginn muss vor dem Schichtende liegen." });
    setBusy(true);
    setMessage(undefined);
    try {
      await save({
        shift_start: shiftStart,
        shift_end: shiftEnd,
        break_minutes: Number(breakMin),
        parking_minutes: Number(parking),
        service_minutes: Number(service),
      });
      setMessage({ ok: true, text: "Gespeichert. Gilt ab der nächsten Berechnung." });
    } catch {
      setMessage({ ok: false, text: FAILED });
    }
    setBusy(false);
  }

  return (
    <form className="mini-form" onSubmit={submit}>
      <fieldset className="shift-fields">
        <legend>Vorgaben für alle Techniker</legend>
        <div className="field-pair">
          <label>
            Schichtbeginn
            <input type="time" required value={shiftStart} onChange={(e) => setShiftStart(e.target.value)} />
          </label>
          <label>
            Schichtende
            <input type="time" required value={shiftEnd} onChange={(e) => setShiftEnd(e.target.value)} />
          </label>
        </div>
        <div className="field-trio">
          <label>
            Pause (min)
            <input type="number" min={0} max={120} required value={breakMin} onChange={(e) => setBreakMin(e.target.value)} />
          </label>
          <label>
            Einsatz (min)
            <input type="number" min={5} max={480} required value={service} onChange={(e) => setService(e.target.value)} />
          </label>
          <label>
            Parken (min)
            <input type="number" min={0} max={60} required value={parking} onChange={(e) => setParking(e.target.value)} />
          </label>
        </div>
        <p className="hint">
          Schicht, Pause und Einsatz kannst du pro Techniker ändern: Liste öffnen, Bearbeiten. Eine eigene Dauer pro Stopp gilt immer zuerst. Parken kommt bei jedem Einsatz dazu.
        </p>
      </fieldset>
      {message && <p role={message.ok ? "status" : "alert"} className={message.ok ? "hint" : "error-text"}>{message.text}</p>}
      <div className="row-actions">
        <button type="submit" className="btn primary" disabled={busy}>Speichern</button>
      </div>
    </form>
  );
}

/** "Arbeitszeiten": Vorgaben der Firma für Schicht, Pause, Einsatzdauer und Parken. */
export function ScheduleForm({ company }: { company: Company }) {
  if (!company.settings) return <p className="hint">Wird geladen.</p>;
  return <Form settings={company.settings} save={company.save} />;
}

import { useState, type FormEvent } from "react";
import type { CompanySettings } from "../../data/rows";
import type { Company } from "../technicians/useCompany";
import { DEVICES } from "./devices";
import { hhmm } from "./shiftTimes";

const FAILED = "Das Speichern hat nicht geklappt. Bitte noch einmal versuchen.";

function Form({ settings, save }: { settings: CompanySettings; save: Company["save"] }) {
  const [shiftStart, setShiftStart] = useState(hhmm(settings.shift_start));
  const [shiftEnd, setShiftEnd] = useState(hhmm(settings.shift_end));
  const [breakMin, setBreakMin] = useState(String(settings.break_minutes));
  const [parking, setParking] = useState(String(settings.parking_minutes));
  const [service, setService] = useState(String(settings.service_minutes));
  const [devices, setDevices] = useState<Record<string, string>>(() =>
    Object.fromEntries(DEVICES.filter((d) => d.id !== "sonstiges").map((d) => [d.id, String(settings.device_minutes[d.id] ?? settings.service_minutes)])),
  );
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
        device_minutes: Object.fromEntries(Object.entries(devices).map(([k, v]) => [k, Number(v)])),
      });
      setMessage({ ok: true, text: "Gespeichert. Gilt ab der nächsten Berechnung." });
    } catch {
      setMessage({ ok: false, text: FAILED });
    }
    setBusy(false);
  }

  return (
    <form className="mini-form" onSubmit={submit}>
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
          Pause in Minuten
          <input type="number" min={0} max={120} required value={breakMin} onChange={(e) => setBreakMin(e.target.value)} />
        </label>
        <label>
          Parken in Minuten
          <input type="number" min={0} max={60} required value={parking} onChange={(e) => setParking(e.target.value)} />
        </label>
        <label>
          Einsatz in Minuten
          <input type="number" min={5} max={480} required value={service} onChange={(e) => setService(e.target.value)} />
        </label>
      </div>
      <fieldset className="shift-fields">
        <legend>Dauer pro Gerät in Minuten</legend>
        <div className="field-trio">
          {DEVICES.filter((d) => d.id !== "sonstiges").map((d) => (
            <label key={d.id}>
              {d.label}
              <input
                type="number"
                min={5}
                max={480}
                required
                value={devices[d.id] ?? ""}
                onChange={(e) => setDevices((all) => ({ ...all, [d.id]: e.target.value }))}
              />
            </label>
          ))}
        </div>
      </fieldset>
      <p className="hint">Ohne Gerät gilt die Dauer pro Einsatz. Parken kommt bei jedem Einsatz dazu. Einzelne Techniker können eine eigene Schicht bekommen: wähle sie in der Liste und tippe auf Bearbeiten.</p>
      {message && <p role={message.ok ? "status" : "alert"} className={message.ok ? "hint" : "error-text"}>{message.text}</p>}
      <div className="row-actions">
        <button type="submit" className="btn primary" disabled={busy}>Speichern</button>
      </div>
    </form>
  );
}

/** "Arbeitszeiten": Vorgaben der Firma für Schicht, Pause, Parken und Dauer. */
export function ScheduleForm({ company }: { company: Company }) {
  if (!company.settings) return <p className="hint">Wird geladen.</p>;
  return <Form settings={company.settings} save={company.save} />;
}

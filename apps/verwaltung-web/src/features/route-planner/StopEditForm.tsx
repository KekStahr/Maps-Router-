import { useState, type FormEvent } from "react";
import type { Device } from "../../data/rows";
import { fromFields, toFields, type AppointmentKind } from "./appointment";
import type { StopDetails } from "./draft";

interface Initial {
  readonly label: string;
  readonly phone: string;
  readonly note: string;
  readonly floor: string;
  readonly address: string;
  readonly windowFrom: string | null;
  readonly windowTo: string | null;
  readonly device: Device | null;
  readonly serviceMinutes: number | null;
}

interface Props {
  readonly initial: Initial;
  /** Dauer, die gilt, wenn nichts eingetragen ist: wird im Feld als Vorgabe gezeigt. */
  readonly defaultMinutes: () => number | undefined;
  readonly onSave: (details: StopDetails) => Promise<void> | void;
  readonly onCancel: () => void;
  /** Geöffnet für einen neuen Termin: Fokus gleich auf das Terminfeld. */
  readonly focusAppointment?: boolean;
}

/** Kunde, Termin und Dauer eines Stopps ändern. */
export function StopEditForm({ initial, defaultMinutes, onSave, onCancel, focusAppointment = false }: Props) {
  const [label, setLabel] = useState(initial.label);
  const [phone, setPhone] = useState(initial.phone);
  const [note, setNote] = useState(initial.note);
  const [floor, setFloor] = useState(initial.floor);
  const [minutes, setMinutes] = useState(initial.serviceMinutes?.toString() ?? "");
  const [appointment, setAppointment] = useState(toFields(initial.windowFrom, initial.windowTo));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(false);
    const parsed = Number.parseInt(minutes, 10);
    try {
      await onSave({
        label: label.trim(),
        phone: phone.trim(),
        note: note.trim(),
        floor: floor.trim(),
        // Gerät gibt es in der Oberfläche nicht mehr; ein vorhandener Wert bleibt unberührt.
        device: initial.device ?? undefined,
        serviceMinutes: Number.isFinite(parsed) ? parsed : undefined,
        ...fromFields(appointment),
      });
    } catch {
      setError(true);
      setBusy(false);
    }
  }

  const patch = (change: Partial<typeof appointment>) => setAppointment((a) => ({ ...a, ...change }));
  const fallback = defaultMinutes();
  return (
    <form className="stop-edit" onSubmit={submit}>
      <label>
        Name
        <input value={label} onChange={(e) => setLabel(e.target.value)} />
      </label>
      <p className="hint">Adresse: {initial.address}</p>
      <label>
        Telefon
        <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
      </label>
      <div className="field-pair">
        <label>
          Dauer in Minuten
          <input
            type="number"
            min={5}
            max={480}
            inputMode="numeric"
            placeholder={fallback === undefined ? "" : String(fallback)}
            value={minutes}
            onChange={(e) => setMinutes(e.target.value)}
          />
        </label>
      </div>
      <div className="field-pair">
        <label>
          Termin
          <select autoFocus={focusAppointment} value={appointment.kind} onChange={(e) => patch({ kind: e.target.value as AppointmentKind })}>
            <option value="none">Keiner</option>
            <option value="fixed">Fester Termin</option>
            <option value="window">Zeitfenster</option>
          </select>
        </label>
        {appointment.kind !== "none" && (
          <div className="field-pair">
            <label>
              {appointment.kind === "fixed" ? "Uhrzeit" : "Von"}
              <input type="time" required value={appointment.from} onChange={(e) => patch({ from: e.target.value })} />
            </label>
            {appointment.kind === "window" && (
              <label>
                Bis
                <input type="time" required value={appointment.to} onChange={(e) => patch({ to: e.target.value })} />
              </label>
            )}
          </div>
        )}
      </div>
      <label>
        Etage (optional)
        <input value={floor} maxLength={50} placeholder="z. B. 3. OG links" onChange={(e) => setFloor(e.target.value)} />
      </label>
      <label>
        Info für den Techniker (optional)
        <textarea rows={3} maxLength={2000} placeholder="z. B. Waschmaschine pumpt nicht ab" value={note} onChange={(e) => setNote(e.target.value)} />
      </label>
      {error && (
        <p role="alert" className="error-text">
          Das Speichern hat nicht geklappt. Bitte noch einmal versuchen.
        </p>
      )}
      <div className="row-actions">
        <button type="submit" className="btn primary small" disabled={busy}>
          Speichern
        </button>
        <button type="button" className="btn small" onClick={onCancel} disabled={busy}>
          Abbrechen
        </button>
      </div>
    </form>
  );
}

import { useState } from "react";
import type { BranchRow } from "@maps/backend-client";
import { BranchSettings } from "../branches/BranchSettings";
import { OfficeSettings } from "./OfficeSettings";
import { SpeedCameraSwitch } from "./SpeedCameraSwitch";
import type { Company } from "../technicians/useCompany";

interface Props {
  readonly company: Company;
  readonly branches: readonly BranchRow[];
  readonly branchesFailed: boolean;
  readonly onBranchesChanged: () => Promise<void>;
  readonly notify: boolean;
  readonly notifySupported: boolean;
  readonly onToggleNotify: () => void;
  readonly signOut: () => void;
}

/** "Einstellungen": Firmenadresse, Zentrale, Blitzerwarner, wie lange der Verlauf bleibt, Benachrichtigungen, Abmelden. */
export function GeneralSettings({ company, branches, branchesFailed, onBranchesChanged, notify, notifySupported, onToggleNotify, signOut }: Props) {
  const current = company.settings?.activity_retention_days;
  const [days, setDays] = useState<string>();
  const [message, setMessage] = useState<{ ok: boolean; text: string }>();
  const value = days ?? (current === undefined ? "" : String(current));

  async function saveDays() {
    setMessage(undefined);
    try {
      await company.save({ activity_retention_days: Number(value) });
      setDays(undefined);
      setMessage({ ok: true, text: "Gespeichert." });
    } catch {
      setMessage({ ok: false, text: "Das Speichern hat nicht geklappt. Bitte noch einmal versuchen." });
    }
  }

  return (
    <div className="sheet-stack">
      <BranchSettings branches={branches} loadFailed={branchesFailed} onChanged={onBranchesChanged} />
      <OfficeSettings company={company} />
      <SpeedCameraSwitch company={company} />
      <div className="setting-row">
        <label>
          Verlauf aufbewahren in Tagen
          <input type="number" min={1} max={30} value={value} disabled={current === undefined} onChange={(e) => setDays(e.target.value)} />
        </label>
        <button type="button" className="btn small" disabled={current === undefined || days === undefined || Number(value) < 1 || Number(value) > 30} onClick={() => void saveDays()}>
          Speichern
        </button>
      </div>
      <p className="hint">Meldungen und Ankunftszeiten werden danach gelöscht. Höchstens 30 Tage.</p>
      {message && <p role={message.ok ? "status" : "alert"} className={message.ok ? "hint" : "error-text"}>{message.text}</p>}
      {notifySupported && (
        <div className="setting-row">
          <span>Hinweis des Browsers bei neuen Meldungen, wenn dieser Tab verdeckt ist</span>
          <button type="button" className="btn small" aria-pressed={notify} onClick={onToggleNotify}>
            {notify ? "Ausschalten" : "Einschalten"}
          </button>
        </div>
      )}
      <div className="setting-row">
        <span>Angemeldet in diesem Browser</span>
        <button type="button" className="btn small" onClick={signOut}>Abmelden</button>
      </div>
    </div>
  );
}

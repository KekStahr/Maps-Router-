import { useState } from "react";
import type { CompanySettings } from "../../data/rows";
import type { Company } from "../technicians/useCompany";
import { phoneValue, PHONE_INVALID } from "./settingsForm";

const FAILED = "Das Speichern hat nicht geklappt. Bitte noch einmal versuchen.";

type Flag = "tech_may_retry" | "tech_may_skip";
const FLAGS: readonly { key: Flag; label: string; hint: string }[] = [
  { key: "tech_may_retry", label: "Techniker dürfen Kunden später nochmal versuchen", hint: "Gilt für alle Techniker in der App." },
  { key: "tech_may_skip", label: "Techniker dürfen Kunden überspringen", hint: "Übersprungene Kunden siehst du beim Techniker und kannst sie neu einplanen." },
];

/** Telefon der Zentrale und was Techniker tun dürfen, wenn sie einen Kunden nicht erreichen. */
export function OfficeSettings({ company }: { readonly company: Company }) {
  const settings = company.settings;
  const [phone, setPhone] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string }>();
  const shown = phone ?? settings?.office_phone ?? "";

  async function save(change: Partial<CompanySettings>, done?: () => void) {
    setBusy(true);
    setMessage(undefined);
    try {
      await company.save(change);
      done?.();
      setMessage({ ok: true, text: "Gespeichert." });
    } catch {
      setMessage({ ok: false, text: FAILED });
    } finally {
      setBusy(false);
    }
  }

  function savePhone() {
    const value = phoneValue(shown);
    if (value === undefined) return setMessage({ ok: false, text: PHONE_INVALID });
    void save({ office_phone: value }, () => setPhone(undefined));
  }

  return (
    <section className="sheet-stack" aria-labelledby="office-title">
      <h3 id="office-title" className="sheet-heading">Zentrale und Kunden nicht erreicht</h3>
      <div className="setting-row">
        <label>
          Telefon der Zentrale
          <input type="tel" maxLength={40} value={shown} disabled={!settings || busy} placeholder="z. B. 0221 123456" onChange={(e) => setPhone(e.target.value)} />
        </label>
        <button type="button" className="btn small" disabled={!settings || busy || phone === undefined} onClick={savePhone}>Speichern</button>
      </div>
      <p className="hint">Die Techniker sehen diese Nummer in der App und rufen dort an, wenn sie einen Kunden nicht erreichen.</p>
      {FLAGS.map((f) => (
        <div key={f.key}>
          <div className="setting-row">
            <span id={`${f.key}-label`}>{f.label}</span>
            <button
              type="button"
              role="switch"
              className="switch"
              aria-checked={settings?.[f.key] === true}
              aria-labelledby={`${f.key}-label`}
              disabled={!settings || busy}
              onClick={() => void save({ [f.key]: !settings?.[f.key] })}
            >
              <span className="switch-knob" aria-hidden="true" />
            </button>
          </div>
          <p className="hint">{f.hint}</p>
        </div>
      ))}
      {message && <p role={message.ok ? "status" : "alert"} className={message.ok ? "hint" : "error-text"}>{message.text}</p>}
    </section>
  );
}

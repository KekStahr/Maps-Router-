import { useState } from "react";
import type { Company } from "../technicians/useCompany";

const LAW =
  "Laut § 23 Abs. 1c StVO darf beim Fahren keine Blitzer-Warnung genutzt werden, auch nicht über den Beifahrer. Bußgeld 75 €, 1 Punkt. Ihr entscheidet selbst, ob ihr das anbietet.";

/** Schalter "Blitzerwarner in der App anbieten". Einschalten verlangt eine Bestätigung, Ausschalten gilt sofort. */
export function SpeedCameraSwitch({ company }: { readonly company: Company }) {
  const allowed = company.settings?.speed_camera_allowed;
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  async function set(value: boolean) {
    setBusy(true);
    setError(undefined);
    try {
      await company.save({ speed_camera_allowed: value });
      setConfirming(false);
    } catch {
      setError("Das Speichern hat nicht geklappt. Bitte noch einmal versuchen.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="sheet-stack" aria-labelledby="camera-title">
      <div className="setting-row">
        <span id="camera-title">Blitzerwarner in der App anbieten</span>
        <button
          type="button"
          role="switch"
          className="switch"
          aria-checked={allowed === true}
          aria-label="Blitzerwarner in der App anbieten"
          disabled={allowed === undefined || busy}
          onClick={() => (allowed ? void set(false) : setConfirming(true))}
        >
          <span className="switch-knob" aria-hidden="true" />
        </button>
      </div>
      <p className="hint">{LAW}</p>
      {confirming && (
        <div role="alertdialog" aria-label="Blitzerwarner einschalten bestätigen" className="confirm">
          <p>Blitzerwarner wirklich anbieten? Die Techniker können ihn dann in der App einschalten. Ihr tragt die Verantwortung dafür.</p>
          <div className="row-actions">
            <button type="button" className="btn small danger-fill" disabled={busy} onClick={() => void set(true)}>Ja, anbieten</button>
            <button type="button" className="btn small" disabled={busy} onClick={() => setConfirming(false)}>Abbrechen</button>
          </div>
        </div>
      )}
      {error && <p role="alert" className="error-text">{error}</p>}
    </section>
  );
}

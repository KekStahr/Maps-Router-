import { useState } from "react";
import type { FullTour, Technician } from "../../data/rows";
import { useServices } from "../../services/services";
import { moveStopToTour, removeStop, reopenStop } from "../route-planner/tourWrites";
import { detailRows } from "./tourRows";
import "./tour-detail.css";

interface Props {
  readonly technician: Technician;
  readonly tour: FullTour | undefined;
  readonly technicians: readonly Technician[];
  readonly toursByTechnician: ReadonlyMap<string, FullTour>;
  readonly reload: () => Promise<void>;
}

const FAILED = "Das hat nicht geklappt. Bitte noch einmal versuchen.";

/** Tour heute: erledigt mit Uhrzeit, aktuell, kommend mit Ankunft, nicht erreicht und übersprungen mit Aktionen. */
export function TourDetail({ technician, tour, technicians, toursByTechnician, reload }: Props) {
  const { supabase } = useServices();
  const [busy, setBusy] = useState<string>();
  const [removing, setRemoving] = useState<string>();
  const [error, setError] = useState<string>();
  if (!tour || tour.stops.length === 0) return <p className="hint">Heute keine Tour.</p>;
  const others = technicians.filter((t) => t.id !== technician.id && toursByTechnician.has(t.id));

  async function act(stopId: string, run: () => Promise<void>) {
    setBusy(stopId);
    setError(undefined);
    try {
      await run();
      setRemoving(undefined);
      await reload();
    } catch {
      setError(FAILED);
    } finally {
      setBusy(undefined);
    }
  }

  return (
    <section className="tour-detail" aria-label={`Tour von ${technician.display_name} heute`}>
      <ol className="plain-list">
        {detailRows(tour.stops).map((row) => {
          const problem = row.kind === "unreachable" || row.kind === "skipped";
          const disabled = busy !== undefined;
          return (
            <li key={row.id} className="tour-row" data-kind={row.kind}>
              <span className="tour-num num" aria-hidden="true">{row.number}</span>
              <span className="tour-text">
                <strong>{row.label}</strong>
                <span className="num">{row.text}</span>
                {row.extra && <span>{row.extra}</span>}
              </span>
              {problem && (
                <span className="tour-actions">
                  <button type="button" className="btn small" disabled={disabled} onClick={() => void act(row.id, () => reopenStop(supabase, row.id))}>Wieder öffnen</button>
                  {others.length > 0 && (
                    <select
                      aria-label={`${row.label} einem anderen Techniker geben`}
                      value=""
                      disabled={disabled}
                      onChange={(e) => {
                        const target = toursByTechnician.get(e.target.value);
                        if (target) void act(row.id, () => moveStopToTour(supabase, row.id, target));
                      }}
                    >
                      <option value="">Verschieben zu</option>
                      {others.map((t) => (
                        <option key={t.id} value={t.id}>{t.display_name}</option>
                      ))}
                    </select>
                  )}
                  <button type="button" className="btn small danger" disabled={disabled} onClick={() => setRemoving(row.id)}>Entfernen</button>
                </span>
              )}
              {removing === row.id && (
                <div role="alertdialog" aria-label="Entfernen bestätigen" className="confirm">
                  <p>{row.label} aus der Tour entfernen?</p>
                  <div className="row-actions">
                    <button type="button" className="btn small danger-fill" disabled={disabled} onClick={() => void act(row.id, () => removeStop(supabase, row.id))}>Ja, entfernen</button>
                    <button type="button" className="btn small" onClick={() => setRemoving(undefined)}>Abbrechen</button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {others.length === 0 && tour.stops.some((s) => s.status === "nicht-erreicht" || s.status === "uebersprungen") && (
        <p className="hint">Verschieben geht zu Technikern, die heute schon eine Tour haben.</p>
      )}
      {error && <p role="alert" className="error-text">{error}</p>}
    </section>
  );
}

import type { ReactNode } from "react";
import { todayInBerlin } from "@maps/backend-client";
import type { CompanySettings, FullTour, LiveRow, Technician } from "../../data/rows";
import { berlinIso, shiftOf } from "../schedule/shiftTimes";
import { DayBar } from "./DayBar";
import { liveState } from "./liveState";
import { phaseText, progressText } from "./phase";

interface Props {
  readonly technicians: readonly Technician[];
  readonly loading: boolean;
  readonly error: boolean;
  readonly onRetry: () => void;
  readonly toursByTechnician: ReadonlyMap<string, FullTour>;
  readonly live: ReadonlyMap<string, LiveRow>;
  readonly company: CompanySettings | undefined;
  readonly now: number;
  readonly selectedId: string | undefined;
  readonly onSelect: (id: string) => void;
  /** Zusatz unter der gewählten Zeile (Planen, Bearbeiten). */
  readonly detail: (technician: Technician) => ReactNode;
}

export function TechnicianList(props: Props) {
  const { technicians, loading, error, selectedId, company } = props;
  if (error) {
    return (
      <p className="error-text">
        Die Techniker konnten nicht geladen werden.{" "}
        <button type="button" className="btn link" onClick={props.onRetry}>Noch einmal versuchen</button>
      </p>
    );
  }
  if (loading && technicians.length === 0) return <p className="hint">Techniker werden geladen.</p>;
  if (technicians.length === 0) return <p className="empty">Noch keine Techniker. Lade den ersten im Menü unten links ein.</p>;
  const today = todayInBerlin();
  return (
    <ul className="tech-list">
      {technicians.map((t) => {
        const tour = props.toursByTechnician.get(t.id);
        const state = liveState(tour, props.live.get(t.id), props.now);
        const selected = t.id === selectedId;
        const shift = company ? shiftOf(t, company) : undefined;
        const progress = progressText(tour);
        return (
          <li key={t.id} className="tech-item" data-selected={selected}>
            <button type="button" className="tech" aria-pressed={selected} onClick={() => props.onSelect(t.id)}>
              <span className={`state-dot is-${state.kind}`} aria-hidden="true" />
              <span className="tech-name">{t.display_name}</span>
              <span className={`tech-state is-${state.kind}`}>{state.word}</span>
              <span className="tech-meta">{[phaseText(tour), progress].filter(Boolean).join(", ")}</span>
              {shift && (
                <DayBar
                  tour={tour}
                  shiftStart={berlinIso(today, shift.start)}
                  shiftEnd={berlinIso(today, shift.end)}
                  now={props.now}
                  label={`${shift.start} bis ${shift.end}`}
                />
              )}
            </button>
            {selected && <div className="tech-detail">{props.detail(t)}</div>}
          </li>
        );
      })}
    </ul>
  );
}

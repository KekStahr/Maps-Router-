import type { BranchRow } from "@maps/backend-client";
import { useCallback, useEffect, useMemo } from "react";
import type { CompanySettings, Technician } from "../../data/rows";
import type { PreviewTour } from "../../map/usePreviewLayer";
import { AddressReview } from "./AddressReview";
import { CarryDialog } from "./CarryDialog";
import { colorFor } from "./colors";
import { DayPreview } from "./DayPreview";
import { technicianInput } from "./gatewayInput";
import { MAX_LINES } from "./parseLines";
import { TechnicianPicker } from "./TechnicianPicker";
import { usePreviewRoutes } from "./usePreviewRoutes";
import { useWeekPlanner } from "./useWeekPlanner";
import type { PlanTour } from "./weekPlan";
import { dayName } from "./week";
import { WeekTabs } from "./WeekTabs";
import "./bulk-planner.css";

interface Props {
  readonly technicians: readonly Technician[];
  readonly company: CompanySettings | undefined;
  readonly branches: readonly BranchRow[];
  readonly reload: () => Promise<void>;
  /** Touren des gezeigten Tages für die Karte. */
  readonly onPreview: (tours: readonly PreviewTour[]) => void;
}

const NO_TOURS: readonly PlanTour[] = [];
const HINT = `Eine Adresse pro Zeile, höchstens ${MAX_LINES}. Mit Name, Dauer und Termin: "Familie Schmitz; Ringstraße 5, Bonn; 90; 10:00-12:00". Dauer in Minuten, Termin als Uhrzeit oder von-bis. Kunden mit Termin bleiben an diesem Tag.`;

/** "Mehrere Kunden verteilen": Adressen für einen Tag eingeben, auf die Techniker verteilen, Überhang rutscht bis Freitag weiter. */
export function BulkPlanner({ technicians, company, branches, reload, onPreview }: Props) {
  const p = useWeekPlanner({ technicians, company, branches, reload });
  const colorOf = useCallback((id: string) => colorFor(Math.max(0, technicians.findIndex((t) => t.id === id))), [technicians]);
  const techList = useMemo(() => technicians.filter((t) => p.selected.has(t.id)).map((t) => ({ id: t.id, name: t.display_name })), [technicians, p.selected]);
  const tours = p.state.days[p.day] ?? NO_TOURS;
  const counts = Object.fromEntries(Object.entries(p.state.days).map(([d, ts]) => [d, ts.reduce((n, t) => n + t.stopIds.length, 0)]));
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const startOf = useCallback(
    (id: string) => {
      const t = technicians.find((x) => x.id === id);
      return t && company ? technicianInput(t, company, branches, p.day) : undefined;
    },
    [technicians, company, branches, p.day],
  );
  const routes = usePreviewRoutes(tours, p.customers, startOf, colorOf);
  useEffect(() => onPreview(routes), [routes, onPreview]);
  useEffect(() => () => onPreview([]), [onPreview]);

  if (technicians.length === 0) return <p className="empty">Noch keine Techniker. Lade zuerst einen Mitarbeiter ein.</p>;
  const busy = p.busy !== undefined;
  const lineCount = p.text.split(/\r?\n/).filter((l) => l.trim()).length;
  return (
    <div className="sheet-stack bulk">
      <WeekTabs week={p.week} active={p.day} counts={counts} onPick={p.setDay} onWeek={p.changeWeek} />
      <div className="bulk-field">
        <label htmlFor="bulk-text">Adressen für {dayName(p.day)}</label>
        <textarea
          id="bulk-text"
          rows={7}
          value={p.text}
          disabled={busy}
          placeholder={"Ringstraße 5, Bonn\nFamilie Schmitz; Hauptstraße 12, Köln; 90; 10:00-12:00"}
          aria-describedby="bulk-hint"
          onChange={(e) => p.setText(e.target.value)}
        />
        <TechnicianPicker technicians={technicians} selected={p.selected} onChange={p.setSelected} colorOf={colorOf} />
      </div>
      <p id="bulk-hint" className="hint">{HINT}</p>
      <AddressReview entries={p.entries} onChoose={p.chooseEntry} />
      <div className="planner-actions">
        <button type="button" className="btn primary" disabled={busy || lineCount === 0 || !company} onClick={() => void p.plan()}>
          {p.busy === "suchen" ? `Adressen werden gesucht (${p.entries.filter((e) => e.suggestions).length} von ${lineCount})` : p.busy === "planen" ? "Wird verteilt" : "Planen"}
        </button>
        <span className="hint">{lineCount > 0 && `${lineCount} Zeilen, ${p.selected.size} Techniker`}</span>
      </div>
      {p.message && <p role={p.message.ok ? "status" : "alert"} className={p.message.ok ? "hint" : "error-text"}>{p.message.text}</p>}
      {p.moved.length > 0 && <CarryDialog moved={p.moved} customers={p.customers} onJump={(d) => (p.setDay(d), p.closeMoved())} onClose={p.closeMoved} />}
      <DayPreview
        day={p.day}
        week={p.week}
        tours={tours}
        leftovers={p.state.leftovers}
        customers={p.customers}
        technicians={techList}
        colorOf={colorOf}
        busyIds={p.replanning}
        disabled={busy}
        onMove={(id, d, t) => void p.move(id, d, t)}
      />
      {total > 0 && (
        <div className="planner-actions">
          <button type="button" className="btn primary" disabled={busy || p.replanning.size > 0} onClick={() => void p.confirm()}>
            {p.busy === "speichern" ? "Wird gespeichert" : `Bestätigen (${total} Kunden)`}
          </button>
          <span className="hint">Speichert für jeden Tag eine Tour pro Techniker. Gibt es schon eine, kommen die Kunden hinten dazu.</span>
        </div>
      )}
    </div>
  );
}

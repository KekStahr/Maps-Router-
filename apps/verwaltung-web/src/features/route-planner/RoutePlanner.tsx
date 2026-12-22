import { remainingStops, todayInBerlin, type BranchRow, type PlanResult } from "@maps/backend-client";
import type { AddressSuggestion } from "@maps/domain";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { CompanySettings, FullTour, LiveRow, Technician } from "../../data/rows";
import { branchOf } from "../branches/branchOf";
import { PhoneLink } from "../../lib/PhoneLink";
import { useServices } from "../../services/services";
import { hasPosition } from "../fleet-map/applyLiveChange";
import { berlinIso, departAt, minutesOf, serviceMinutesFor, shiftOf } from "../schedule/shiftTimes";
import { phaseText, progressText } from "../technicians/phase";
import { isRecent } from "../technicians/liveFreshness";
import { AddressCombobox } from "./AddressCombobox";
import { defaultEnd, defaultStart, endOfTour, placeOptions, resolvePlace, type Place } from "./endpoints";
import { addToDraft, removeFromDraft, setDraftOrder, updateDraftStop, type Draft, type StopDetails } from "./draft";
import { arrayMove, mergeStops, type PlanStop } from "./mergeStops";
import { buildPlanView } from "./planView";
import { PlanTimeline } from "./PlanTimeline";
import { pickStart } from "./pickStart";
import { StopList } from "./StopList";
import type { EditRequest } from "./StopRow";
import { reopenStop, updateStopDetails } from "./tourWrites";
import { useSaveTour } from "./useSaveTour";
import "./planner.css";
import "./stop-list.css";

interface Props {
  readonly technician: Technician;
  readonly tour: FullTour | undefined;
  readonly live: LiveRow | undefined;
  readonly company: CompanySettings | undefined;
  readonly branches: readonly BranchRow[];
  readonly now: number;
  readonly draft: Draft;
  readonly onDraft: (change: (draft: Draft) => Draft) => void;
  readonly onClearDraft: () => void;
  readonly reload: () => Promise<void>;
  readonly editRequest?: EditRequest | undefined;
}

/** Ist der gespeicherte Plan noch der aktuelle? Sonst würden Zeiten zu einer anderen Reihenfolge stehen. */
function matchesStops(plan: PlanResult, stops: readonly PlanStop[]): boolean {
  const open = remainingStops(stops).map((s) => s.id);
  const planned = plan.schedule?.map((s) => s.id) ?? [];
  return planned.length === open.length && planned.every((id, i) => id === open[i]);
}

export function RoutePlanner({ technician, tour, live, company, branches, now, draft, onDraft, onClearDraft, reload, editRequest }: Props) {
  const { supabase } = useServices();
  const [mode, setMode] = useState<"auto" | "manuell">(tour?.planning ?? "auto");
  const [plan, setPlan] = useState<PlanResult>();
  // undefined = Standard aus dem Profil (Start) bzw. gespeichertes Ziel der Tour (Ende)
  const [startPlace, setStartPlace] = useState<Place>();
  const [endPlace, setEndPlace] = useState<Place>();
  const { busy, error, run } = useSaveTour(reload, (result) => {
    onClearDraft();
    setPlan(result);
  });
  const stops = useMemo(() => mergeStops(tour?.stops ?? [], draft), [tour, draft]);
  const movableIds = stops.filter((s) => s.status === "offen").map((s) => s.id);

  // "N" springt ins Adressfeld, solange man nicht gerade in einem Feld tippt.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "n" || e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable]")) return;
      e.preventDefault();
      document.querySelector<HTMLInputElement>("[data-address-input]")?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const livePoint = hasPosition(live) ? { lat: live.lat, lng: live.lng } : undefined;
  const recentLive = livePoint && isRecent(live?.updated_at, now) ? livePoint : undefined;
  const defaultStartPlace = defaultStart(technician, branches);
  const shownStart = startPlace ?? defaultStartPlace;
  const shownEnd = endPlace ?? (tour ? endOfTour(tour, technician, branches) : defaultEnd(technician, branches));
  const end = resolvePlace(shownEnd, technician, branches);
  // Wer nichts umstellt, startet wie bisher von der aktuellen Position, sonst vom Standard des Profils.
  const chosenStart = startPlace ? resolvePlace(startPlace, technician, branches)?.position : undefined;
  const start = chosenStart ?? pickStart({
    live: recentLive,
    startFrom: technician.start_from,
    home: { lat: technician.home_lat, lng: technician.home_lng },
    branch: branchOf(technician, branches),
    tourStart: tour ? { lat: tour.start_lat, lng: tour.start_lng } : undefined,
  });
  const lastStop = stops[stops.length - 1];
  const near = lastStop ? { lat: lastStop.lat, lng: lastStop.lng } : livePoint;

  const shift = company ? shiftOf(technician, company) : undefined;
  const today = todayInBerlin();
  const shiftEnd = shift ? { text: shift.end, iso: berlinIso(today, shift.end) } : undefined;
  const minutes = company ? minutesOf(technician, company) : undefined;
  const timing = useMemo(
    () =>
      company && shift && minutes
        ? {
            departAt: departAt(berlinIso(today, shift.start), now),
            shiftEnd: berlinIso(today, shift.end),
            breakMinutes: minutes.breakMinutes,
            serviceMinutesOf: (s: PlanStop) => serviceMinutesFor(s, minutes.serviceMinutes, company.parking_minutes),
          }
        : undefined,
    // `now` ändert sich alle 15 s; die Abfahrtszeit wird nur beim Klick gebraucht, also reicht die Minute.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [company, minutes?.breakMinutes, minutes?.serviceMinutes, shift?.start, shift?.end, today, Math.floor(now / 60000)],
  );
  const defaultMinutes = useCallback(() => minutes?.serviceMinutes, [minutes?.serviceMinutes]);

  const add = (address: AddressSuggestion) =>
    onDraft((d) => addToDraft(d, { id: crypto.randomUUID(), address }));
  const moveTo = (id: string, targetId: string) =>
    onDraft((d) => setDraftOrder(d, arrayMove(movableIds, movableIds.indexOf(id), movableIds.indexOf(targetId))));
  const shiftStop = (id: string, delta: number) => {
    const from = movableIds.indexOf(id);
    onDraft((d) => setDraftOrder(d, arrayMove(movableIds, from, from + delta)));
  };
  const saveDetails = useCallback(
    async (stop: PlanStop, details: StopDetails) => {
      if (stop.isNew) return onDraft((d) => updateDraftStop(d, stop.id, details));
      await updateStopDetails(supabase, stop.id, details);
      // Neuer Termin für einen nicht erreichten oder übersprungenen Kunden: wieder anfahren.
      if (details.windowFrom && (stop.status === "nicht-erreicht" || stop.status === "uebersprungen")) await reopenStop(supabase, stop.id);
      await reload();
    },
    [supabase, reload, onDraft],
  );

  const save = (optimize: boolean) =>
    void run({ technicianId: technician.id, savedStops: tour?.stops ?? [], draft, start, end, optimize, mode, ...(timing && { timing }) });
  const canSave = !busy && (stops.length > 0 || tour !== undefined);
  const progress = progressText(tour);
  const startOptions = placeOptions(technician, branches, false);
  const endOptions = placeOptions(technician, branches, true);
  const fresh = plan && matchesStops(plan, stops) ? plan : undefined;
  const view = buildPlanView(fresh, (id) => stops.find((s) => s.id === id)?.label ?? "Stopp", shiftEnd?.iso);
  const missedIds = useMemo(() => new Set(view?.rows.filter((r) => r.missed).map((r) => r.id)), [view]);

  return (
    <section className="planner" aria-label={`Tour von ${technician.display_name}`}>
      <p className="hint">
        {[phaseText(tour), progress].filter(Boolean).join(", ")}
        {technician.phone && (
          <>
            {", "}
            <PhoneLink phone={technician.phone} />
          </>
        )}
      </p>
      <div className="planner-mode">
        <span id="mode-label" className="hint">Reihenfolge</span>
        <div className="segmented" role="group" aria-labelledby="mode-label">
          <button type="button" aria-pressed={mode === "auto"} onClick={() => setMode("auto")}>Automatisch</button>
          <button type="button" aria-pressed={mode === "manuell"} onClick={() => setMode("manuell")}>Manuell</button>
        </div>
      </div>
      <p className="hint">
        {mode === "auto"
          ? "Der Planer sortiert die Stopps nach Weg und Terminen."
          : "Deine Reihenfolge bleibt. Ziehe die Stopps oder nutze am Griff die Pfeiltasten."}
      </p>
      <div className="field-pair">
        <label>
          Start
          <select value={shownStart} onChange={(e) => setStartPlace(e.target.value as Place)} disabled={busy}>
            {startOptions.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </label>
        <label>
          Ende
          <select value={shownEnd} onChange={(e) => setEndPlace(e.target.value as Place)} disabled={busy}>
            {endOptions.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </label>
      </div>
      <p className="hint">Start und Ende kommen aus dem Profil des Technikers und gelten nur für diese Tour. Mit aktueller Position startet die Berechnung dort.</p>
      <AddressCombobox label="Adresse hinzufügen (Taste N)" near={near} onPick={add} disabled={busy} />
      {stops.length === 0 ? (
        <p className="empty">Noch keine Stopps. Tippe oben eine Adresse ein und drücke Enter.</p>
      ) : (
        <StopList
          stops={stops}
          disabled={busy}
          defaultMinutes={defaultMinutes}
          missedIds={missedIds}
          onRemove={(id) => onDraft((d) => removeFromDraft(d, id))}
          onMoveTo={moveTo}
          onShift={shiftStop}
          onSaveDetails={saveDetails}
          editRequest={editRequest}
        />
      )}
      {error && (
        <p role="alert" className="error-text">
          {error}
        </p>
      )}
      <div className="planner-actions">
        <button type="button" className="btn primary" disabled={!canSave} onClick={() => save(true)}>
          {busy ? "Wird gespeichert" : mode === "auto" ? "Tour berechnen" : "Zeiten berechnen"}
        </button>
        {draft.order !== undefined && (
          <button type="button" className="btn" disabled={!canSave} onClick={() => save(false)}>
            Reihenfolge so speichern
          </button>
        )}
      </div>
      {(draft.added.length > 0 || draft.removedIds.length > 0 || draft.order !== undefined) && (
        <p className="hint">Änderungen sind noch nicht gespeichert. Der Techniker sieht sie erst nach dem Speichern.</p>
      )}
      {view && <PlanTimeline view={view} shiftEnd={shiftEnd} endLabel={end?.label} />}
      {plan && !fresh && <p className="hint">Die Zeiten passen nicht mehr zur Liste. Berechne die Tour neu.</p>}
    </section>
  );
}

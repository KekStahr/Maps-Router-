import { useEffect, useRef, useState, type DragEvent, type KeyboardEvent } from "react";
import { PhoneLink } from "../../lib/PhoneLink";
import { appointmentText } from "./appointment";
import type { StopDetails } from "./draft";
import type { PlanStop } from "./mergeStops";
import { StopEditForm } from "./StopEditForm";
import type { RailKind } from "./stopRail";
import { stopTiming } from "./stopTiming";

/** Von außen (Hinweis "Kunde nicht erreicht"): diesen Stopp zum Bearbeiten öffnen. `at` macht jede Anfrage neu. */
export interface EditRequest {
  readonly stopId: string;
  readonly at: number;
}

export interface StopRowProps {
  readonly stop: PlanStop;
  readonly number: number;
  /** Linie, die in diesen Stopp führt, und Linie, die zum nächsten führt. */
  readonly inKind: RailKind | undefined;
  readonly outKind: RailKind | undefined;
  readonly dropEdge: "before" | "after" | undefined;
  readonly disabled: boolean;
  readonly defaultMinutes: () => number | undefined;
  /** Rot markieren: Termin wird verpasst. */
  readonly missed: boolean;
  readonly onRemove: () => void;
  readonly onShift: (delta: number) => void;
  readonly onSaveDetails: (details: StopDetails) => Promise<void> | void;
  readonly onDragStart: (event: DragEvent) => void;
  readonly onDragOver: (event: DragEvent) => void;
  readonly onDrop: (event: DragEvent) => void;
  readonly onDragEnd: () => void;
  readonly editRequest?: EditRequest | undefined;
}

const STATUS_TEXT: Record<string, string> = { erledigt: "Erledigt", unterwegs: "Unterwegs", offen: "", "nicht-erreicht": "Nicht erreicht", uebersprungen: "Übersprungen" };

export function StopRow(props: StopRowProps) {
  const { stop, number, inKind, outKind, disabled } = props;
  const facts = [
    appointmentText(stop.windowFrom, stop.windowTo),
    stop.serviceMinutes ? `${stop.serviceMinutes} min` : "",
  ].filter(Boolean);
  const [editing, setEditing] = useState(false);
  const movable = stop.status === "offen";
  const timing = stopTiming(stop);
  const row = useRef<HTMLLIElement>(null);
  const request = props.editRequest;
  useEffect(() => {
    if (!request) return;
    setEditing(true);
    row.current?.scrollIntoView({ block: "center" });
  }, [request]);

  function onGripKey(event: KeyboardEvent) {
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    event.preventDefault();
    props.onShift(event.key === "ArrowUp" ? -1 : 1);
  }

  return (
    <li
      ref={row}
      className="stop"
      data-status={stop.status}
      data-edge={props.dropEdge}
      draggable={movable && !disabled && !editing}
      onDragStart={props.onDragStart}
      onDragOver={props.onDragOver}
      onDrop={props.onDrop}
      onDragEnd={props.onDragEnd}
    >
      <div className="rail" aria-hidden="true">
        {inKind && <span className={`rail-seg rail-in rail-${inKind}`} />}
        {outKind && <span className={`rail-seg rail-out rail-${outKind}`} />}
        <span className="pin" data-kind={inKind ?? "done"}>{number}</span>
      </div>
      <div className="stop-body">
        {editing ? (
          <StopEditForm
            initial={{
              label: stop.label,
              phone: stop.phone ?? "",
              note: stop.note ?? "",
              floor: stop.floor ?? "",
              address: stop.address,
              windowFrom: stop.windowFrom,
              windowTo: stop.windowTo,
              device: stop.device,
              serviceMinutes: stop.serviceMinutes,
            }}
            defaultMinutes={props.defaultMinutes}
            focusAppointment={request !== undefined}
            onSave={async (details) => {
              await props.onSaveDetails(details);
              setEditing(false);
            }}
            onCancel={() => setEditing(false)}
          />
        ) : (
          <>
            <div className="stop-main">
              <p className="stop-label">{stop.label}</p>
              {stop.address !== stop.label && <p className="stop-meta">{stop.address}</p>}
              <p className="stop-meta">
                {[STATUS_TEXT[stop.status] ?? "", stop.isNew ? "Noch nicht gespeichert" : "", timing.eta].filter(Boolean).join(", ")}
              </p>
              {facts.length > 0 && <p className={`stop-facts${props.missed ? " is-missed" : ""}`}>{facts.join(", ")}</p>}
              {timing.lateHint && <p className="stop-late">{timing.lateHint}</p>}
              {stop.phone && <p className="stop-meta"><PhoneLink phone={stop.phone} /></p>}
              {stop.floor && <p className="stop-meta">Etage: {stop.floor}</p>}
              {stop.note && <p className="stop-meta">Info: {stop.note}</p>}
              {stop.doneNote && <p className="stop-meta">Rückmeldung: {stop.doneNote}</p>}
            </div>
            <div className="stop-tools">
              <button type="button" className="icon-btn" disabled={disabled} onClick={() => setEditing(true)} aria-label={`Kundendaten von ${stop.label} bearbeiten`} title="Bearbeiten">
                <svg viewBox="0 0 20 20" width="16" height="16"><path d="M3 14.5V17h2.5L15 7.5 12.5 5 3 14.5zM16.7 6.3a1 1 0 0 0 0-1.4l-1.6-1.6a1 1 0 0 0-1.4 0l-1.2 1.2 3 3 1.2-1.2z" fill="currentColor" /></svg>
              </button>
              {movable && (
                <>
                  <button type="button" className="icon-btn grip" data-grip={stop.id} disabled={disabled} onKeyDown={onGripKey} aria-label={`${stop.label} verschieben. Mit Pfeil nach oben oder unten, oder ziehen.`} title="Verschieben">
                    <svg viewBox="0 0 20 20" width="16" height="16">{[5, 10, 15].map((y) => [7, 13].map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.5" fill="currentColor" />))}</svg>
                  </button>
                  <button type="button" className="icon-btn danger" disabled={disabled} onClick={props.onRemove} aria-label={`${stop.label} entfernen`} title="Entfernen">
                    <svg viewBox="0 0 20 20" width="16" height="16"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
                  </button>
                </>
              )}
            </div>
          </>
        )}
      </div>
    </li>
  );
}

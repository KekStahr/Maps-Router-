import { useEffect, useRef, useState, type DragEvent } from "react";
import type { StopDetails } from "./draft";
import type { PlanStop } from "./mergeStops";
import { StopRow, type EditRequest } from "./StopRow";
import { railKinds } from "./stopRail";

interface Props {
  readonly stops: readonly PlanStop[];
  readonly disabled: boolean;
  readonly defaultMinutes: () => number | undefined;
  /** Ids von Stopps, deren Termin verpasst wird. */
  readonly missedIds: ReadonlySet<string>;
  readonly onRemove: (id: string) => void;
  readonly onMoveTo: (id: string, targetId: string) => void;
  readonly onShift: (id: string, delta: number) => void;
  readonly onSaveDetails: (stop: PlanStop, details: StopDetails) => Promise<void> | void;
  readonly editRequest?: EditRequest | undefined;
}

/** Die Liste wiederholt die Route: dieselbe Linie wie auf der Karte läuft durch die Nummern. */
export function StopList({ stops, disabled, defaultMinutes, missedIds, onRemove, onMoveTo, onShift, onSaveDetails, editRequest }: Props) {
  const [dragId, setDragId] = useState<string>();
  const [overId, setOverId] = useState<string>();
  const [announcement, setAnnouncement] = useState("");
  const focusAfter = useRef<string | undefined>(undefined);
  const kinds = railKinds(stops);

  // Nach dem Verschieben per Tastatur sitzt der Knopf an anderer Stelle: Fokus zurückgeben.
  useEffect(() => {
    if (focusAfter.current === undefined) return;
    document.querySelector<HTMLElement>(`[data-grip="${focusAfter.current}"]`)?.focus();
    focusAfter.current = undefined;
  }, [stops]);

  function shift(stop: PlanStop, index: number, delta: number) {
    const movable = stops.filter((s) => s.status === "offen");
    const target = movable[movable.findIndex((s) => s.id === stop.id) + delta];
    if (!target) return;
    focusAfter.current = stop.id;
    onShift(stop.id, delta);
    setAnnouncement(`${stop.label} ist jetzt Stopp ${index + 1 + delta} von ${stops.length}.`);
  }

  function edgeOf(stop: PlanStop, index: number): "before" | "after" | undefined {
    if (stop.id !== overId || dragId === undefined) return undefined;
    return stops.findIndex((s) => s.id === dragId) < index ? "after" : "before";
  }

  const end = () => {
    setDragId(undefined);
    setOverId(undefined);
  };

  return (
    <>
      <ol className="stop-list">
        {stops.map((stop, i) => (
          <StopRow
            key={stop.id}
            stop={stop}
            number={i + 1}
            inKind={i === 0 && kinds[i] === "done" ? undefined : kinds[i]}
            outKind={kinds[i + 1]}
            dropEdge={edgeOf(stop, i)}
            disabled={disabled}
            defaultMinutes={defaultMinutes}
            missed={missedIds.has(stop.id)}
            editRequest={editRequest?.stopId === stop.id ? editRequest : undefined}
            onRemove={() => onRemove(stop.id)}
            onShift={(delta) => shift(stop, i, delta)}
            onSaveDetails={(details) => onSaveDetails(stop, details)}
            onDragStart={(e: DragEvent) => {
              e.dataTransfer.effectAllowed = "move";
              e.dataTransfer.setData("text/plain", stop.id);
              setDragId(stop.id);
            }}
            onDragOver={(e: DragEvent) => {
              if (dragId === undefined || stop.status !== "offen" || stop.id === dragId) return;
              e.preventDefault();
              setOverId(stop.id);
            }}
            onDrop={(e: DragEvent) => {
              e.preventDefault();
              if (dragId !== undefined && stop.status === "offen") onMoveTo(dragId, stop.id);
              end();
            }}
            onDragEnd={end}
          />
        ))}
      </ol>
      <p className="visually-hidden" role="status" aria-live="polite">
        {announcement}
      </p>
    </>
  );
}

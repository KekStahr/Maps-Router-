import { isClosed, type StopRowStatus } from "@maps/backend-client";
import type { Device, FullStop } from "../../data/rows";
import type { Draft } from "./draft";

/** Ein Stopp, wie die Liste ihn zeigt: gespeicherte Stopps plus lokale Änderungen. */
export interface PlanStop {
  readonly id: string;
  readonly label: string;
  readonly address: string;
  readonly lat: number;
  readonly lng: number;
  readonly status: StopRowStatus;
  readonly phone: string | null;
  readonly note: string | null;
  readonly floor: string | null;
  readonly etaAt: string | null;
  readonly plannedAt: string | null;
  readonly doneNote: string | null;
  readonly windowFrom: string | null;
  readonly windowTo: string | null;
  readonly device: Device | null;
  readonly serviceMinutes: number | null;
  /** Noch nicht in der Datenbank. */
  readonly isNew: boolean;
}

function fromSaved(s: FullStop): PlanStop {
  return {
    id: s.id,
    label: s.label,
    address: s.address,
    lat: s.lat,
    lng: s.lng,
    status: s.status,
    phone: s.phone,
    note: s.note,
    floor: s.floor,
    etaAt: s.eta_at,
    plannedAt: s.planned_at,
    doneNote: s.done_note,
    windowFrom: s.window_from,
    windowTo: s.window_to,
    device: s.device,
    serviceMinutes: s.service_minutes,
    isNew: false,
  };
}

/**
 * Gespeicherte Stopps und Entwurf zusammenführen. Was der Techniker inzwischen selbst
 * ergänzt hat, bleibt sichtbar und wird nie gelöscht. Erledigte und laufende Stopps stehen
 * immer vorn und lassen sich nicht entfernen. Schon gespeicherte Ids werden nicht verdoppelt.
 */
export function mergeStops(saved: readonly FullStop[], draft: Draft): PlanStop[] {
  const savedIds = new Set(saved.map((s) => s.id));
  const removed = new Set(draft.removedIds);
  const kept = saved.filter((s) => s.status !== "offen" || !removed.has(s.id)).map(fromSaved);
  const fresh: PlanStop[] = draft.added
    .filter((a) => !savedIds.has(a.id))
    .map((a) => ({
      id: a.id,
      label: a.label ?? a.address.label,
      address: a.address.label,
      lat: a.address.position.lat,
      lng: a.address.position.lng,
      status: "offen",
      phone: a.phone ?? null,
      note: a.note ?? null,
      floor: a.floor?.trim() || null,
      etaAt: null,
      plannedAt: null,
      doneNote: null,
      windowFrom: a.windowFrom ?? null,
      windowTo: a.windowTo ?? null,
      device: a.device ?? null,
      serviceMinutes: a.serviceMinutes ?? null,
      isNew: true,
    }));
  // Übersprungen zählt wie erledigt, "nicht erreicht" bleibt der aktuelle Stopp (wie unterwegs).
  const done = kept.filter(isClosed);
  const running = kept.filter((s) => s.status === "unterwegs" || s.status === "nicht-erreicht");
  const movable = [...kept.filter((s) => s.status === "offen"), ...fresh];
  const order = draft.order;
  const rank = new Map((order ?? []).map((id, i) => [id, i]));
  const sorted = order ? [...movable].sort((a, b) => (rank.get(a.id) ?? order.length) - (rank.get(b.id) ?? order.length)) : movable;
  return [...done, ...running, ...sorted];
}

/** Element von `from` nach `to` schieben (Ziel wird auf die Liste begrenzt). */
export function arrayMove<T>(items: readonly T[], from: number, to: number): T[] {
  const next = [...items];
  if (from < 0 || from >= next.length) return next;
  const [item] = next.splice(from, 1) as [T];
  next.splice(Math.max(0, Math.min(to, next.length)), 0, item);
  return next;
}

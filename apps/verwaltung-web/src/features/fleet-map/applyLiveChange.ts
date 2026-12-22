import type { LiveRow } from "../../data/rows";

export type LiveMap = ReadonlyMap<string, LiveRow>;

/** Ein Realtime-Ereignis, nur die Felder, die wir brauchen. */
export interface LiveChange {
  readonly eventType: string;
  readonly new: unknown;
  readonly old: unknown;
}

/**
 * Behalten wird eine Zeile mit Position (Auto) oder mit Pause (nur für den Text in der Liste).
 * Position aus (lat/lng null, keine Pause) heißt: nichts anzeigen.
 */
function isShown(row: LiveRow): boolean {
  return row.paused_at !== null || (row.lat !== null && row.lng !== null);
}

export function toLiveMap(rows: readonly LiveRow[]): LiveMap {
  return new Map(rows.filter(isShown).map((r) => [r.technician_id, r]));
}

/** Wendet ein Ereignis direkt an, ohne neu zu laden. DELETE enthält nur den Schlüssel in `old`. */
export function applyLiveChange(rows: LiveMap, change: LiveChange): LiveMap {
  const next = new Map(rows);
  if (change.eventType === "DELETE") {
    const id = (change.old as { technician_id?: unknown } | null)?.technician_id;
    if (typeof id !== "string") return rows;
    next.delete(id);
    return next;
  }
  const row = change.new as LiveRow | null;
  if (!row || typeof row.technician_id !== "string") return rows;
  if (isShown(row)) next.set(row.technician_id, row);
  else next.delete(row.technician_id);
  return next;
}

/** Nur Zeilen mit Ort werden Autos auf der Karte. */
export function hasPosition(row: LiveRow | undefined): row is LiveRow & { lat: number; lng: number } {
  return row !== undefined && row.lat !== null && row.lng !== null;
}

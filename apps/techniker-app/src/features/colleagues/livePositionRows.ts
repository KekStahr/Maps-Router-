/** Zeile der Tabelle live_positions. Ohne Koordinaten = Position ist aus. */
export interface LiveRow {
  readonly technician_id: string;
  readonly lat: number | null;
  readonly lng: number | null;
  readonly updated_at: string;
}

/** Was Supabase Realtime liefert (nur INSERT/UPDATE; DELETE trägt in `old` nur die technician_id). */
export interface LivePayload {
  readonly eventType: "INSERT" | "UPDATE" | "DELETE";
  readonly new: Partial<LiveRow>;
  readonly old: Partial<LiveRow>;
}

export interface Colleague {
  readonly id: string;
  readonly lat: number;
  readonly lng: number;
}

/** Länger nicht gemeldet = Auto verschwindet von der Karte. */
export const COLLEAGUE_MAX_AGE_MS = 10 * 60_000;

/** Meldung direkt in die Liste einarbeiten, ohne neu zu laden. */
export function applyLivePayload(rows: readonly LiveRow[], payload: LivePayload): LiveRow[] {
  if (payload.eventType === "DELETE") {
    return rows.filter((r) => r.technician_id !== payload.old.technician_id);
  }
  const row = payload.new;
  if (!row.technician_id || row.updated_at === undefined) return [...rows];
  const next = { technician_id: row.technician_id, lat: row.lat ?? null, lng: row.lng ?? null, updated_at: row.updated_at };
  return [...rows.filter((r) => r.technician_id !== next.technician_id), next];
}

/** Nur Kollegen mit Position, nicht ich selbst, nicht älter als 10 Minuten. */
export function visibleColleagues(rows: readonly LiveRow[], myId: string, nowMs: number): Colleague[] {
  const out: Colleague[] = [];
  for (const r of rows) {
    if (r.technician_id === myId || r.lat === null || r.lng === null) continue;
    const age = nowMs - Date.parse(r.updated_at);
    if (Number.isNaN(age) || age > COLLEAGUE_MAX_AGE_MS) continue;
    out.push({ id: r.technician_id, lat: r.lat, lng: r.lng });
  }
  return out;
}

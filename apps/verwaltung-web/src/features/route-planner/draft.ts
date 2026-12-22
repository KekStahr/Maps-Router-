import type { Device, NewStop } from "@maps/backend-client";

/** Kundendaten, die das Büro beim Anlegen mitgibt. Leer = nicht gesetzt. */
export interface StopDetails {
  readonly label?: string;
  readonly phone?: string;
  /** Infotext für den Techniker, z. B. was kaputt ist (max. 2000 Zeichen). */
  readonly note?: string;
  /** Etage oder Lage, z. B. "3. OG" (max. 50 Zeichen). */
  readonly floor?: string;
  /** Termin als ISO-Zeit: beide gleich = fester Termin, sonst Zeitfenster. undefined = kein Termin. */
  readonly windowFrom?: string | undefined;
  readonly windowTo?: string | undefined;
  readonly device?: Device | undefined;
  /** Abweichende Arbeitsdauer in Minuten. */
  readonly serviceMinutes?: number | undefined;
}

export type DraftStop = NewStop & { readonly floor?: string | undefined };

const DETAIL_KEYS = ["floor", "windowFrom", "windowTo", "device", "serviceMinutes"] as const;

/** Lokale Änderungen eines Technikers, erst beim Speichern in die Datenbank geschrieben. */
export interface Draft {
  readonly added: readonly DraftStop[];
  readonly removedIds: readonly string[];
  /** Gewünschte Reihenfolge der verschiebbaren Stopps (Ids). Fehlt = nicht verschoben. */
  readonly order?: readonly string[];
}

export const emptyDraft: Draft = { added: [], removedIds: [] };

function withoutFromOrder(draft: Draft, id: string): Draft {
  const { order, ...rest } = draft;
  return order ? { ...rest, order: order.filter((x) => x !== id) } : rest;
}

export function addToDraft(draft: Draft, stop: DraftStop): Draft {
  return { ...draft, added: [...draft.added, stop] };
}

/** Ein noch nicht gespeicherter Stopp verschwindet ganz, ein gespeicherter wird zum Löschen vorgemerkt. */
export function removeFromDraft(draft: Draft, id: string): Draft {
  const base = withoutFromOrder(draft, id);
  if (draft.added.some((s) => s.id === id)) return { ...base, added: draft.added.filter((s) => s.id !== id) };
  return draft.removedIds.includes(id) ? base : { ...base, removedIds: [...draft.removedIds, id] };
}

export function setDraftOrder(draft: Draft, order: readonly string[]): Draft {
  return { ...draft, order };
}

export function updateDraftStop(draft: Draft, id: string, details: StopDetails): Draft {
  // Leere Angaben (undefined) entfernen den Wert, statt ihn als Schlüssel stehen zu lassen.
  const merge = (s: DraftStop): DraftStop => {
    const next: Record<string, unknown> = { ...s, ...details };
    for (const key of DETAIL_KEYS) if (next[key] === undefined) delete next[key];
    return next as unknown as DraftStop;
  };
  return { ...draft, added: draft.added.map((s) => (s.id === id ? merge(s) : s)) };
}

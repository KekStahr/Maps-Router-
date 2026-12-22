import type { MatrixCell, MatrixCellCache } from "@maps/routing-client";

export interface MatrixCellCacheOptions {
  /** Standard 12 h: Fahrzeiten ändern sich kaum, eine Wochenplanung trifft dieselben Adressen mehrmals. */
  readonly ttlMs?: number;
  /** Standard 50 000 Zellen (wenige MB). Danach fliegt die am längsten ungenutzte raus. */
  readonly maxCells?: number;
  readonly now?: () => number;
}

/** LRU-Speicher im Prozess (Map hält die Einfügereihenfolge: vorn = am längsten ungenutzt). Geht beim Neustart verloren. */
export function createMatrixCellCache(options: MatrixCellCacheOptions = {}): MatrixCellCache {
  const ttlMs = options.ttlMs ?? 12 * 3600_000;
  const maxCells = options.maxCells ?? 50_000;
  const now = options.now ?? Date.now;
  const cells = new Map<string, { cell: MatrixCell; until: number }>();
  return {
    get(key) {
      const entry = cells.get(key);
      if (!entry) return undefined;
      cells.delete(key);
      if (entry.until <= now()) return undefined;
      cells.set(key, entry);
      return entry.cell;
    },
    set(key, cell) {
      cells.delete(key);
      cells.set(key, { cell, until: now() + ttlMs });
      while (cells.size > maxCells) cells.delete(cells.keys().next().value as string);
    },
  };
}

export interface AddAddressDeps<Snapshot> {
  /** Stopp unten anhängen (mit fester Kennung, ein zweiter Versuch legt nichts doppelt an). */
  addStop(): Promise<void>;
  /** Tour frisch laden, damit auch der neue Stopp (und Änderungen vom Büro) dabei sind. */
  reload(): Promise<Snapshot>;
  /** Beste Reihenfolge aller Stopp-Ids; der aktuelle Stopp bleibt vorn. */
  optimize(snapshot: Snapshot): Promise<string[]>;
  /** Reihenfolge speichern, mit ALLEN Ids. */
  reorder(snapshot: Snapshot, orderedIds: string[]): Promise<void>;
}

/** Fehlercode der Datenbank: Die Stoppliste hat sich während des Rechnens geändert. */
const LIST_CHANGED = "PT409";

const isListChanged = (error: unknown): boolean => (error as { code?: unknown } | null)?.code === LIST_CHANGED;

/** Adresse anhängen, neu sortieren, speichern. Bei geänderter Liste einmal neu laden und wiederholen. */
export async function addAddressFlow<Snapshot>(deps: AddAddressDeps<Snapshot>): Promise<void> {
  await deps.addStop();
  for (let attempt = 0; ; attempt++) {
    const snapshot = await deps.reload();
    const order = await deps.optimize(snapshot);
    try {
      await deps.reorder(snapshot, order);
      return;
    } catch (error) {
      if (attempt >= 1 || !isListChanged(error)) throw error;
    }
  }
}

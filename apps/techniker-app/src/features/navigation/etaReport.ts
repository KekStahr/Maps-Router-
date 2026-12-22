/** Aufenthalt pro Zwischenstopp in Minuten, für die Ankunftszeit der späteren Stopps. */
export const STAY_MINUTES = 15;
/** Höchstens so oft wird dem Büro eine neue Ankunftszeit gemeldet. */
export const ETA_MIN_INTERVAL_MS = 60_000;
/** Erst bei so viel Verschiebung lohnt sich eine Meldung. */
export const ETA_MIN_SHIFT_MS = 2 * 60_000;

export interface StopEta {
  readonly id: string;
  readonly eta_at: string;
}

/**
 * Ankunftszeit je offenem Stopp. `legDurationsS[0]` ist die Rest-Fahrzeit zum aktuellen Stopp,
 * die weiteren sind volle Fahrzeiten; zwischen den Stopps kommt der Aufenthalt dazu.
 */
export function computeStopEtas(nowMs: number, stopIds: readonly string[], legDurationsS: readonly number[]): StopEta[] {
  const etas: StopEta[] = [];
  let at = nowMs;
  stopIds.forEach((id, i) => {
    const drive = legDurationsS[i];
    if (drive === undefined) return;
    at += drive * 1000 + (i > 0 ? STAY_MINUTES * 60_000 : 0);
    etas.push({ id, eta_at: new Date(at).toISOString() });
  });
  return etas;
}

export interface EtaGateInput {
  readonly nowMs: number;
  readonly lastSentAt: number | undefined;
  readonly lastSent: readonly StopEta[];
  readonly next: readonly StopEta[];
}

/** Höchstens einmal pro Minute und nur, wenn sich eine Zeit um 2 Minuten oder mehr verschoben hat. */
export function shouldSendEtas({ nowMs, lastSentAt, lastSent, next }: EtaGateInput): boolean {
  if (next.length === 0) return false;
  if (lastSentAt !== undefined && nowMs - lastSentAt < ETA_MIN_INTERVAL_MS) return false;
  const before = new Map(lastSent.map((e) => [e.id, Date.parse(e.eta_at)]));
  return next.some((e) => {
    const old = before.get(e.id);
    return old === undefined || Math.abs(Date.parse(e.eta_at) - old) >= ETA_MIN_SHIFT_MS;
  });
}

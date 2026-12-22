/** Pause nach einem Fehler, damit das Gateway nicht bombardiert wird. */
export const REROUTE_PAUSE_MS = 15_000;

export interface RerouteGateInput {
  readonly inFlight: boolean;
  readonly lastFailureAt: number | undefined;
  readonly nowMs: number;
}

/** Nur eine Anfrage zur Zeit und nach einem Fehler erst nach einer Pause wieder. */
export function canRequestRoute({ inFlight, lastFailureAt, nowMs }: RerouteGateInput): boolean {
  if (inFlight) return false;
  return lastFailureAt === undefined || nowMs - lastFailureAt >= REROUTE_PAUSE_MS;
}

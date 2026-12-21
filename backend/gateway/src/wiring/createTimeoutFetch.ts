/** `fetch` mit Zeitlimit: hängt ein Upstream, bekommt der Client nach `timeoutMs` ein 504 statt Warten ohne Ende. */
export function createTimeoutFetch(timeoutMs: number, base: typeof fetch = fetch): typeof fetch {
  return (input, init) => base(input, { ...init, signal: AbortSignal.timeout(timeoutMs) });
}

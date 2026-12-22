/** Fehler, den wir bewusst werfen: Status und deutsche Meldung gehen so an den Client. */
export class ApiError extends Error {
  constructor(
    readonly status: 400 | 401 | 403 | 413 | 422 | 429 | 500 | 502 | 504,
    /** Deutsche Meldung für den Client, niemals Text vom Upstream. */
    message: string,
    /** Optional: Sekunden bis zum nächsten Versuch (Header `Retry-After`). */
    readonly retryAfterS?: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

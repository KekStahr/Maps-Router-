export interface RateLimitResult {
  readonly allowed: boolean;
  /** Sekunden, bis wieder Platz ist (nur sinnvoll, wenn nicht erlaubt). */
  readonly retryAfterS: number;
}

export interface RateLimiter {
  /** Zählt eine Anfrage für `key` (Benutzer-Id) und sagt, ob sie durchgeht. */
  hit(key: string): RateLimitResult;
}

export interface RateLimiterOptions {
  /** Erlaubte Anfragen pro Zeitfenster und Benutzer. */
  readonly limit: number;
  readonly windowMs: number;
  /** Eigene Uhr, für Tests. Standard: `Date.now`. */
  readonly now?: () => number;
}

interface Window {
  startedAt: number;
  count: number;
}

/**
 * Einfaches Zählfenster im Speicher (reicht für eine Instanz).
 * Bei mehreren Instanzen zählt jede für sich: dann Redis o. Ä. nehmen.
 */
export function createRateLimiter(options: RateLimiterOptions): RateLimiter {
  const now = options.now ?? Date.now;
  const windows = new Map<string, Window>();

  /** Abgelaufene Fenster wegräumen, damit der Speicher nicht wächst. */
  function sweep(time: number): void {
    for (const [key, w] of windows) {
      if (time - w.startedAt >= options.windowMs) windows.delete(key);
    }
  }

  return {
    hit(key) {
      const time = now();
      if (windows.size > 1000) sweep(time);
      let w = windows.get(key);
      if (!w || time - w.startedAt >= options.windowMs) {
        w = { startedAt: time, count: 0 };
        windows.set(key, w);
      }
      w.count += 1;
      const retryAfterS = Math.max(1, Math.ceil((w.startedAt + options.windowMs - time) / 1000));
      return { allowed: w.count <= options.limit, retryAfterS };
    },
  };
}

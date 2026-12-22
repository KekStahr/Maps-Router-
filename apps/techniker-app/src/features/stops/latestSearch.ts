export interface LatestSearch {
  run(query: string): void;
  cancel(): void;
}

/**
 * Suche beim Tippen: wartet kurz, bricht die vorige Anfrage ab und nimmt nur das Ergebnis
 * des zuletzt getippten Textes an. Ein später eintreffendes altes Ergebnis wird verworfen.
 */
export function createLatestSearch<T>(
  search: (query: string, signal: AbortSignal) => Promise<T>,
  onResult: (query: string, result: T) => void,
  onError: (error: unknown) => void,
  debounceMs = 250,
): LatestSearch {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let controller: AbortController | undefined;
  let latest = 0;

  const cancel = () => {
    clearTimeout(timer);
    controller?.abort();
    latest++;
  };

  return {
    cancel,
    run(query) {
      cancel();
      const mine = latest;
      timer = setTimeout(() => {
        const current = new AbortController();
        controller = current;
        search(query, current.signal).then(
          (result) => {
            if (mine === latest && !current.signal.aborted) onResult(query, result);
          },
          (error: unknown) => {
            if (mine === latest && !current.signal.aborted) onError(error);
          },
        );
      }, debounceMs);
    },
  };
}

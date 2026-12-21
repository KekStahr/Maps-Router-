/** Nur für Tests: ein `fetch`, das immer dasselbe JSON liefert und die Anfragen mitschreibt. */
export interface FakeFetch {
  readonly fetch: typeof fetch;
  readonly calls: { url: string; init: RequestInit | undefined }[];
}

export function fakeFetchReturning(body: unknown, status = 200): FakeFetch {
  const calls: FakeFetch["calls"] = [];
  const fakeFetch = (async (url: string, init?: RequestInit) => {
    calls.push({ url, init });
    return new Response(JSON.stringify(body), { status });
  }) as unknown as typeof fetch;
  return { fetch: fakeFetch, calls };
}

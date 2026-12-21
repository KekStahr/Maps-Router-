import type { ClientOptions } from "./clientOptions";
import { RoutingHttpError } from "./routingHttpError";

export interface FetchJsonRequest {
  readonly options: ClientOptions;
  /** Pfad mit führendem Schrägstrich, ggf. mit Query, z. B. "/api?q=abc". */
  readonly path: string;
  /** Wenn gesetzt: POST mit diesem JSON, sonst GET. */
  readonly jsonBody?: unknown;
}

/** Schickt die Anfrage und gibt das JSON zurück. Wirft `RoutingHttpError` bei Nicht-2xx. */
export async function fetchJson(request: FetchJsonRequest): Promise<unknown> {
  const { options, path, jsonBody } = request;
  const doFetch = options.fetch ?? fetch;
  const url = options.baseUrl.replace(/\/+$/, "") + path;
  const init: RequestInit =
    jsonBody === undefined
      ? { method: "GET" }
      : {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(jsonBody),
        };
  const response = await doFetch(url, init);
  if (!response.ok) {
    throw new RoutingHttpError(response.status, url, await response.text());
  }
  return response.json();
}

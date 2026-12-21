import type { ClientOptions } from "../http/clientOptions";

export interface GeoapifyOptions {
  readonly apiKey: string;
  /** Standard: https://api.geoapify.com */
  readonly baseUrl?: string;
  readonly fetch?: typeof fetch;
}

/** Macht aus den Geoapify-Einstellungen die allgemeinen `ClientOptions` für `fetchJson`. */
export function toClientOptions(options: GeoapifyOptions): ClientOptions {
  return {
    baseUrl: options.baseUrl ?? "https://api.geoapify.com",
    ...(options.fetch ? { fetch: options.fetch } : {}),
  };
}

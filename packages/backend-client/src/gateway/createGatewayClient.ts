import type { AddressSuggestion, LatLng, Route } from "@maps/domain";
import { GatewayError } from "./gatewayError";

export interface GatewayClientOptions {
  readonly baseUrl: string;
  /** Liefert das aktuelle Supabase-Access-Token, `undefined` = nicht angemeldet. */
  readonly getAccessToken: () => Promise<string | undefined>;
  readonly fetch?: typeof fetch;
}

export interface OptimizeStop {
  readonly id: string;
  readonly position: LatLng;
  /** Arbeitsdauer inklusive Parken. */
  readonly serviceMinutes?: number;
  readonly windowFrom?: string;
  readonly windowTo?: string;
}

export interface OptimizeInput {
  readonly start: LatLng;
  readonly stops: readonly OptimizeStop[];
  /** Dieser Stopp bleibt vorn (wird gerade angefahren). */
  readonly pinFirstStopId?: string;
  /** Abfahrt und Schichtende als ISO-Zeit. Ohne beides liefert das Gateway nur die Reihenfolge. */
  readonly departAt?: string;
  readonly shiftEnd?: string;
  readonly breakMinutes?: number;
  /** Fester Endpunkt der Tour (z.B. Zuhause), nur zusammen mit `departAt`. Antwort enthält dann `endArrival`. */
  readonly end?: LatLng;
  /** auto = Gateway sortiert, manuell = Reihenfolge bleibt, es werden nur Zeiten gerechnet. */
  readonly mode?: "auto" | "manuell";
}

export interface StopSchedule {
  readonly id: string;
  readonly arriveAt: string;
  readonly startAt: string;
  readonly leaveAt: string;
  readonly waitS: number;
  readonly lateS: number;
}

export type PlanWarning = { readonly kind: "window"; readonly stopId: string } | { readonly kind: "shift" };

/** Antwort von POST /optimize. Ältere Gateways liefern nur `order`. */
export interface PlanResult {
  readonly order: string[];
  readonly schedule?: readonly StopSchedule[];
  readonly endAt?: string;
  /** Ankunft am Endpunkt (ISO), nur wenn `end` gesendet wurde. Die Schicht-Warnung bezieht sich darauf. */
  readonly endArrival?: string;
  readonly warnings?: readonly PlanWarning[];
}

/** Body von POST /distribute: Stopps eines Tages auf bis zu 10 Techniker verteilen (bis 60 Stopps). */
export interface DistributeInput {
  /** Tag als YYYY-MM-DD. */
  readonly day: string;
  /** Kommt auf die Arbeitszeit jedes Stopps drauf. */
  readonly parkingMinutes?: number;
  readonly technicians: readonly {
    readonly id: string;
    readonly start: LatLng;
    readonly end?: LatLng;
    /** ISO-Zeiten. */
    readonly shiftStart: string;
    readonly shiftEnd: string;
    readonly breakMinutes?: number;
  }[];
  readonly stops: readonly {
    readonly id: string;
    readonly lat: number;
    readonly lng: number;
    readonly serviceMinutes: number;
    readonly windowFrom?: string;
    readonly windowTo?: string;
  }[];
}

/** Tour eines Technikers. Zeiten als ISO, `endArrival` nur mit Endpunkt. */
export interface Assignment {
  readonly technicianId: string;
  readonly order: string[];
  readonly schedule: readonly StopSchedule[];
  readonly endAt: string;
  readonly endArrival?: string;
  readonly workMinutes: number;
}

/** window: Termin schafft niemand; shift: passt in keine Schicht mehr. */
export interface UnassignedStop {
  readonly stopId: string;
  readonly reason: "window" | "shift";
}

export interface DistributeResult {
  readonly assignments: readonly Assignment[];
  readonly unassigned: readonly UnassignedStop[];
}

export interface GatewayClient {
  suggestAddresses(query: string, near?: LatLng, signal?: AbortSignal): Promise<AddressSuggestion[]>;
  /** Beste Reihenfolge als Stopp-Ids. */
  optimize(input: OptimizeInput): Promise<string[]>;
  /** Wie `optimize`, aber mit Uhrzeiten und Warnungen, wenn das Gateway sie liefert. */
  plan(input: OptimizeInput): Promise<PlanResult>;
  route(start: LatLng, stops: readonly LatLng[], signal?: AbortSignal): Promise<Route>;
  /** Verteilt Stopps auf Techniker (gleiche Mengengrenze wie `plan`). */
  distribute(input: DistributeInput): Promise<DistributeResult>;
}

// Das Gateway lehnt unbekannte Felder ab: nur lat/lng schicken, auch wenn z. B. ein GpsFix ankommt.
const point = ({ lat, lng }: LatLng): LatLng => ({ lat, lng });

/** Der einzige Weg der Apps zu Route, Reihenfolge und Adresssuche. */
export function createGatewayClient(options: GatewayClientOptions): GatewayClient {
  const baseUrl = options.baseUrl.replace(/\/+$/, "");
  const doFetch = options.fetch ?? ((input, init) => fetch(input, init));

  async function request(path: string, init: RequestInit): Promise<unknown> {
    const token = await options.getAccessToken();
    if (token === undefined) throw new GatewayError(401, "Bitte neu anmelden.");
    let response: Response;
    try {
      response = await doFetch(`${baseUrl}${path}`, {
        ...init,
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      });
    } catch (error) {
      // Abbruch ist kein Fehler für den Benutzer: Aufrufer erkennt ihn an seinem Signal.
      if (init.signal?.aborted) throw error;
      throw new GatewayError(0, "Der Server ist nicht erreichbar. Internetverbindung prüfen.");
    }
    const body: unknown = await response.json().catch(() => undefined);
    if (!response.ok) {
      const message = (body as { error?: unknown } | undefined)?.error;
      throw new GatewayError(
        response.status,
        typeof message === "string" ? message : "Der Server hat einen Fehler gemeldet.",
      );
    }
    return body;
  }

  const post = (path: string, body: unknown, signal?: AbortSignal) =>
    request(path, { method: "POST", body: JSON.stringify(body), ...(signal && { signal }) });

  const client: GatewayClient = {
    async suggestAddresses(query, near, signal) {
      const params = [`q=${encodeURIComponent(query)}`];
      if (near) params.push(`lat=${near.lat}`, `lng=${near.lng}`);
      const init: RequestInit = signal ? { signal } : {};
      return (await request(`/addresses?${params.join("&")}`, init)) as AddressSuggestion[];
    },
    async plan({ start, stops, pinFirstStopId, departAt, shiftEnd, breakMinutes, end, mode }) {
      const body = {
        start: point(start),
        stops: stops.map(({ position, ...rest }) => ({ ...rest, position: point(position) })),
        ...(pinFirstStopId !== undefined && { pinFirstStopId }),
        ...(departAt !== undefined && { departAt }),
        ...(shiftEnd !== undefined && { shiftEnd }),
        ...(breakMinutes !== undefined && { breakMinutes }),
        ...(end !== undefined && { end: point(end) }),
        ...(mode !== undefined && { mode }),
      };
      return (await post("/optimize", body)) as PlanResult;
    },
    async optimize(input) {
      return (await client.plan(input)).order;
    },
    async distribute({ technicians, ...rest }) {
      const techs = technicians.map(({ start, end, ...t }) => ({ ...t, start: point(start), ...(end && { end: point(end) }) }));
      return (await post("/distribute", { ...rest, technicians: techs })) as DistributeResult;
    },
    async route(start, stops, signal) {
      return (await post("/route", { start: point(start), stops: stops.map(point) }, signal)) as Route;
    },
  };
  return client;
}

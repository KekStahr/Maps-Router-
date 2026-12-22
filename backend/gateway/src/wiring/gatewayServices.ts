import type { LatLng } from "@maps/domain";
import type { AddressSearch, RouteProvider, StopToOrder } from "@maps/routing-client";

/** Bestimmt die Stopp-Reihenfolge ab `start` (Stopp-Ids). Optional bleibt ein Stopp vorn. */
export type OptimizeStops = (
  start: LatLng,
  stops: readonly StopToOrder[],
  options: { pinFirstStopId?: string },
) => Promise<string[]>;

/** Stopp mit Arbeitszeit (Sekunden) und optionalem Kundentermin (Epoch-ms). */
export interface StopToSchedule extends StopToOrder {
  readonly serviceS: number;
  readonly window?: { readonly fromMs: number; readonly toMs: number };
}

export interface StopSchedule {
  readonly id: string;
  readonly arriveAt: number;
  readonly startAt: number;
  readonly leaveAt: number;
  readonly waitS: number;
  readonly lateS: number;
}

export interface TourSchedule {
  readonly order: string[];
  readonly schedule: StopSchedule[];
  readonly endAt: number;
  readonly warnings: ({ kind: "window"; stopId: string } | { kind: "shift" })[];
}

/** Reihenfolge (oder die gegebene bei `manuell`) samt Uhrzeiten. Zeiten in Epoch-ms. */
export type ScheduleStops = (
  start: LatLng,
  stops: readonly StopToSchedule[],
  options: {
    departAt: number;
    shiftEndMs?: number;
    breakS: number;
    mode: "auto" | "manuell";
    pinFirstStopId?: string;
  },
) => Promise<TourSchedule>;

/**
 * Alles, was die Routen von außen brauchen. Im Betrieb zeigen die Teile auf Geoapify bzw. eigene Server,
 * in Tests auf Fakes (kein Netz).
 */
export interface GatewayServices {
  /** Route inklusive Tempolimits (liefert der Anbieter selbst). */
  readonly routes: RouteProvider;
  readonly optimize: OptimizeStops;
  /** Zeitplan; braucht eine Fahrzeit-Matrix. */
  readonly schedule: ScheduleStops;
  readonly addressSearch: AddressSearch;
}

import type { LatLng } from "@maps/domain";
import type { AddressSearch, RouteProvider, StopToOrder } from "@maps/routing-client";

/** Bestimmt die Stopp-Reihenfolge ab `start` (Stopp-Ids). Optional bleibt ein Stopp vorn. */
export type OptimizeStops = (
  start: LatLng,
  stops: readonly StopToOrder[],
  options: { pinFirstStopId?: string },
) => Promise<string[]>;

/**
 * Alles, was die Routen von außen brauchen. Im Betrieb zeigen die Teile auf Geoapify bzw. eigene Server,
 * in Tests auf Fakes (kein Netz).
 */
export interface GatewayServices {
  /** Route inklusive Tempolimits (liefert der Anbieter selbst). */
  readonly routes: RouteProvider;
  readonly optimize: OptimizeStops;
  readonly addressSearch: AddressSearch;
}

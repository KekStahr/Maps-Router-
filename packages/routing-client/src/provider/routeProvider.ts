import type { LatLng, Route } from "@maps/domain";

/** Austauschbare Routenberechnung (Geoapify im Test, eigenes Valhalla später). */
export interface RouteProvider {
  /** Route vom Start über alle Stopps in dieser Reihenfolge. Pro Stopp eine RouteLeg, inklusive Tempolimits. */
  route(start: LatLng, stops: readonly LatLng[]): Promise<Route>;
}

import { GatewayError, remainingStops } from "@maps/backend-client";
import type { LatLng, Route } from "@maps/domain";
import { useEffect, useRef, useState } from "react";
import type { FullTour } from "../../data/rows";
import { useServices } from "../../services/services";

export interface RoutePreview {
  readonly route: Route | undefined;
  readonly error: string | undefined;
}

interface Input {
  readonly technicianId: string | undefined;
  readonly tour: FullTour | undefined;
  /** Aktuelle Live-Position des Technikers, nur wenn sie jung genug ist. */
  readonly recentLive: LatLng | undefined;
}

/**
 * Route der übrigen Stopps. Neu geholt wird nur, wenn der Techniker oder die übrigen Stopps
 * (Ids und Orte) wechseln, nicht bei jeder neuen Live-Position.
 */
export function useRoutePreview({ technicianId, tour, recentLive }: Input): RoutePreview {
  const { gateway } = useServices();
  const [state, setState] = useState<RoutePreview>({ route: undefined, error: undefined });
  const latest = useRef({ tour, recentLive });
  latest.current = { tour, recentLive };

  const remaining = tour ? remainingStops(tour.stops) : [];
  const key = `${technicianId ?? ""}|${remaining.map((s) => `${s.id}:${s.lat}:${s.lng}`).join(",")}`;

  useEffect(() => {
    const { tour: current, recentLive: live } = latest.current;
    const rest = current ? remainingStops(current.stops) : [];
    if (!current || rest.length === 0) {
      setState({ route: undefined, error: undefined });
      return;
    }
    const lastDone = current.stops.filter((s) => s.status === "erledigt").at(-1);
    const start: LatLng =
      live ?? (lastDone ? { lat: lastDone.lat, lng: lastDone.lng } : { lat: current.start_lat, lng: current.start_lng });
    const controller = new AbortController();
    gateway
      .route(start, rest.map((s) => ({ lat: s.lat, lng: s.lng })), controller.signal)
      .then((route) => {
        if (!controller.signal.aborted) setState({ route, error: undefined });
      })
      .catch((e: unknown) => {
        if (controller.signal.aborted) return;
        const message = e instanceof GatewayError ? e.message : "Die Route konnte nicht geladen werden.";
        setState({ route: undefined, error: message });
      });
    return () => controller.abort();
  }, [gateway, key]);

  return state;
}

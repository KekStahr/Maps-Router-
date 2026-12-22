import type { GpsFix, LatLng, Route } from "@maps/domain";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { gateway } from "../../services/gateway";
import { errorText } from "../../ui/errorText";
import { canRequestRoute } from "./rerouteGate";

export type RouteStatus = "loading" | "ready" | "error";

interface State {
  readonly status: RouteStatus;
  readonly route: Route | null;
  /** Zählt bei jeder neuen Route hoch: alles, was an der alten Route hing, beginnt von vorn. */
  readonly version: number;
  readonly error: string | null;
  /** Kurzer Hinweis, wenn eine Neuberechnung nicht klappte und die alte Route bleibt. */
  readonly notice: string | null;
}

const START: State = { status: "loading", route: null, version: 0, error: null, notice: null };

/**
 * Holt die Route vom Gateway: von der aktuellen Position über alle Stopps in `waypoints`.
 * Eine neue Route wird geholt, wenn sich die Stopps ändern oder `reroute()` gerufen wird.
 */
export function useRoute(waypoints: readonly LatLng[], fix: GpsFix | null) {
  const [state, setState] = useState<State>(START);
  const fixRef = useRef(fix);
  fixRef.current = fix;
  const inFlight = useRef(false);
  const lastFailureAt = useRef<number | undefined>(undefined);
  const generation = useRef(0);
  const abort = useRef<AbortController | undefined>(undefined);
  const hasFix = fix !== null;

  // Gleiche Stopps (auch bei neuem Array) = gleiche Route.
  const key = useMemo(() => waypoints.map((w) => `${w.lat.toFixed(5)},${w.lng.toFixed(5)}`).join("|"), [waypoints]);
  const points = useRef(waypoints);
  points.current = waypoints;

  const request = useCallback(async (initial: boolean) => {
    const start = fixRef.current;
    if (!start) return;
    if (!canRequestRoute({ inFlight: inFlight.current, lastFailureAt: lastFailureAt.current, nowMs: Date.now() })) return;
    const mine = ++generation.current;
    const controller = new AbortController();
    abort.current = controller;
    inFlight.current = true;
    setState((s) => ({ ...s, status: "loading", error: null, notice: null }));
    try {
      const route = await gateway.route(start, points.current, controller.signal);
      if (mine !== generation.current) return;
      lastFailureAt.current = undefined;
      setState((s) => ({ status: "ready", route, version: s.version + 1, error: null, notice: null }));
    } catch (e) {
      if (mine !== generation.current) return;
      lastFailureAt.current = Date.now();
      // Alte Route bleibt (nur ein Hinweis); ohne alte Route gibt es nichts zu fahren: Fehler zeigen.
      setState((s) =>
        s.route && !initial
          ? { ...s, status: "ready", notice: "Neue Route klappt gerade nicht. Ich versuche es gleich nochmal." }
          : { ...START, status: "error", error: errorText(e) },
      );
    } finally {
      if (mine === generation.current) inFlight.current = false;
    }
  }, []);

  useEffect(() => {
    if (!hasFix) return;
    // Neue Stopps: laufende Anfrage verwerfen, Pause aufheben, von vorn.
    generation.current++;
    abort.current?.abort();
    inFlight.current = false;
    lastFailureAt.current = undefined;
    setState(START);
    void request(true);
  }, [key, hasFix, request]);

  const retry = useCallback(() => {
    lastFailureAt.current = undefined;
    void request(true);
  }, [request]);
  const reroute = useCallback(() => void request(false), [request]);

  return { ...state, retry, reroute };
}

import type { GpsFix } from "@maps/domain";
import { useEffect, useRef } from "react";
import { markStopArrived } from "../stops/stopActions";
import type { AppStop } from "../tour/toStops";
import { ARRIVED_RADIUS_M, isWithin } from "./arrival";

/** Innerhalb von 60 m des aktuellen Stopps wird "angekommen" einmal gemeldet (nur wenn noch leer). */
export function useArrivalMark(stop: AppStop | undefined, fix: GpsFix | null): void {
  const tried = useRef(new Set<string>());
  useEffect(() => {
    if (!stop || stop.arrivedAt !== null || !fix || tried.current.has(stop.id)) return;
    if (!isWithin(fix, stop.position, ARRIVED_RADIUS_M)) return;
    tried.current.add(stop.id);
    void markStopArrived(stop.id).then((ok) => ok || tried.current.delete(stop.id));
  }, [stop, fix]);
}

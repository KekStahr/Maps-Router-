import type { GpsFix, Route } from "@maps/domain";
import { useEffect, useRef, useState } from "react";
import { speak, stopSpeaking } from "./speak";
import { INITIAL_STEP_STATE, stepNavigation, type StepResult } from "./stepNavigation";

/**
 * Pro GPS-Position den Navi-Schritt rechnen (Fortschritt, Ansage, Tempo, "abseits").
 * Der gemerkte Zustand (Ansagen, Abseits-Zähler, Abschnitts-Hinweis) beginnt bei jeder neuen Route von vorn.
 */
export function useGuidance(
  route: Route | null,
  routeVersion: number,
  fix: GpsFix | null,
  lost: boolean,
  onOffRoute: () => void,
): StepResult | null {
  const [step, setStep] = useState<StepResult | null>(null);
  const state = useRef(INITIAL_STEP_STATE);
  const lostRef = useRef(lost);
  lostRef.current = lost;
  const offRouteRef = useRef(onOffRoute);
  offRouteRef.current = onOffRoute;

  useEffect(() => {
    state.current = INITIAL_STEP_STATE;
    setStep(null);
  }, [routeVersion]);

  useEffect(() => {
    const leg = route?.legs[0];
    if (!leg || !fix || lostRef.current) return;
    const result = stepNavigation(state.current, fix, leg);
    if (!result) return;
    state.current = result.state;
    setStep(result);
    if (result.announcement) speak(result.announcement);
    if (result.state.offRoute.isOffRoute) offRouteRef.current();
  }, [fix, route]);

  useEffect(() => stopSpeaking, []);
  return step;
}

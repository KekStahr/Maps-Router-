import type { EndFrom } from "@maps/backend-client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useAction } from "../../ui/useAction";
import { reportUnreachable, startStop, switchTarget } from "../stops/stopActions";
import type { CompanyRules } from "../tour/useCompanyRules";
import type { AppStop } from "../tour/toStops";
import { carouselItems, currentStopId, needsSkipConfirm, resolveFocus } from "./dayPlan";
import { unreachableChoices, type UnreachableChoice } from "./stopMenu";

/**
 * Zustand des Tagesplans: Fokus, Rückfrage beim Überspringen, Wahl fürs Tagesende, Auswahl nach "nicht erreicht".
 * Liegt über den Bildschirmen, weil "nicht erreicht" den Stopp beendet und der Bildschirm dabei wechselt.
 */
export function useDayPlan(stops: readonly AppStop[], rules: CompanyRules, reload: () => Promise<void>) {
  const items = useMemo(() => carouselItems(stops), [stops]);
  const current = currentStopId(stops);
  const [tapped, setTapped] = useState<string | null>(null);
  // Neuer aktueller Stopp (erledigt, Ziel gewechselt): der Fokus springt wieder auf ihn.
  useEffect(() => setTapped(null), [current]);
  const focusKey = resolveFocus(items, tapped, current);
  const focused = stops.find((s) => s.id === focusKey);

  // Tagesende nur auf dem Handy umstellen; gespeichert wird erst, wenn alle Stopps fertig sind.
  const [endOverride, setEndOverride] = useState<EndFrom | null>(null);
  const endFrom = endOverride ?? rules.endFrom;
  const dayEndLabel = endFrom === "zuhause" ? "Nach Hause" : rules.endBranch ? `Filiale ${rules.endBranch.name}` : "Zur Filiale";

  const [pending, setPending] = useState<AppStop | null>(null);
  const go = useCallback(
    async (stop: AppStop) => {
      const driving = stops.find((s) => s.status === "unterwegs");
      await (driving ? switchTarget(driving.id, stop.id) : startStop(stop.id));
      await reload();
    },
    [stops, reload],
  );
  const confirm = useAction(async () => {
    if (pending) await go(pending);
    setPending(null);
  });
  /** Als nächstes Ziel: bei einem späteren Stopp erst nachfragen. */
  const requestTarget = useCallback(
    async (stop: AppStop) => {
      if (needsSkipConfirm(stops, stop.id)) return setPending(stop);
      await go(stop);
    },
    [stops, go],
  );

  const [unreachable, setUnreachable] = useState<AppStop | null>(null);
  const reportUnreachableStop = useCallback(
    async (stop: AppStop) => {
      await reportUnreachable(stop.id, "melden");
      setUnreachable(stop);
      void reload().catch(() => undefined);
    },
    [reload],
  );
  const chooseUnreachable = useCallback(
    async (stop: AppStop, choice: UnreachableChoice, note: string | undefined) => {
      await reportUnreachable(stop.id, choice, note);
      setUnreachable(null);
      await reload();
    },
    [reload],
  );

  return {
    items,
    current,
    focusKey,
    focused,
    setFocus: setTapped,
    endFrom,
    setEndFrom: setEndOverride,
    dayEndLabel,
    pending,
    confirm,
    cancelPending: () => setPending(null),
    requestTarget,
    unreachable,
    choices: unreachableChoices(rules),
    reportUnreachableStop,
    chooseUnreachable,
    closeUnreachable: () => setUnreachable(null),
  };
}

export type DayPlan = ReturnType<typeof useDayPlan>;

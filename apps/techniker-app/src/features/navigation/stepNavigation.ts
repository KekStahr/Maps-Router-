import type { GpsFix, RouteLeg } from "@maps/domain";
import {
  computeLegProgress,
  detectOffRoute,
  INITIAL_ANNOUNCEMENT_STATE,
  INITIAL_OFF_ROUTE_STATE,
  isSpeeding,
  pickAnnouncement,
  speedLimitAt,
  type AnnouncementState,
  type LegProgress,
  type OffRouteState,
  type SpeedingLevel,
} from "@maps/navigation-core";

/** Alles, was von einer GPS-Position zur nächsten gemerkt wird. Bei neuer Route zurücksetzen. */
export interface StepState {
  readonly hintSegment: number | undefined;
  readonly offRoute: OffRouteState;
  readonly announce: AnnouncementState;
}

export const INITIAL_STEP_STATE: StepState = {
  hintSegment: undefined,
  offRoute: INITIAL_OFF_ROUTE_STATE,
  announce: INITIAL_ANNOUNCEMENT_STATE,
};

export interface StepResult {
  readonly state: StepState;
  readonly progress: LegProgress;
  readonly speedKmh: number | undefined;
  /** Zahl = km/h, `null` = keine Begrenzung, `undefined` = unbekannt. */
  readonly limitKmh: number | null | undefined;
  readonly speeding: SpeedingLevel;
  /** Text für die Sprachausgabe oder `null`. */
  readonly announcement: string | null;
}

/** Der "Typische Ablauf pro GPS-Position" aus navigation-core, als eine reine Funktion. */
export function stepNavigation(state: StepState, fix: GpsFix, leg: RouteLeg): StepResult | null {
  const progress = computeLegProgress(fix, leg, state.hintSegment);
  if (!progress) return null;

  const offRoute = detectOffRoute(state.offRoute, fix, progress.snap);
  const picked = progress.next
    ? pickAnnouncement(state.announce, {
        maneuver: progress.next.maneuver,
        maneuverIndex: progress.next.index,
        distanceM: progress.next.distanceM,
        speedMps: fix.speedMps,
      })
    : { state: state.announce, announcement: null };

  const limitKmh = speedLimitAt(leg, progress.snap.segmentIndex);
  const speedKmh = fix.speedMps === undefined ? undefined : Math.round(Math.max(0, fix.speedMps) * 3.6);
  return {
    state: { hintSegment: progress.snap.segmentIndex, offRoute, announce: picked.state },
    progress,
    speedKmh,
    limitKmh,
    speeding: speedKmh === undefined ? "none" : isSpeeding(speedKmh, limitKmh),
    announcement: picked.announcement?.text ?? null,
  };
}

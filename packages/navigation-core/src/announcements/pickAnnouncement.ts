import type { Maneuver } from "@maps/domain";
import {
  INITIAL_ANNOUNCEMENT_STATE,
  type AnnouncementState,
  type AnnouncementTrigger,
} from "./announcementState";
import { ANNOUNCEMENT_THRESHOLDS as T } from "./announcementThresholds";
import { buildManeuverPhrase } from "./buildManeuverPhrase";

export interface AnnouncementInput {
  readonly maneuver: Maneuver;
  /** Kennung des Manövers, z. B. Index in `leg.maneuvers`. */
  readonly maneuverIndex: number;
  readonly distanceM: number;
  readonly speedMps?: number | undefined;
}

export interface Announcement {
  readonly trigger: AnnouncementTrigger;
  readonly text: string;
}

export interface AnnouncementResult {
  readonly state: AnnouncementState;
  readonly announcement: Announcement | null;
}

function secondsToManeuver(distanceM: number, speedMps: number | undefined): number {
  const speed = speedMps ?? T.fallbackSpeedMps;
  return speed < T.standstillMps ? Number.POSITIVE_INFINITY : distanceM / speed;
}

function chooseTrigger(state: AnnouncementState, distanceM: number, seconds: number): AnnouncementTrigger | null {
  const isNow = distanceM <= T.nowDistanceM || seconds <= T.nowSeconds;
  if (isNow) return state.nowDone ? null : "now";
  if (seconds <= T.distanceSeconds) return state.distanceDone ? null : "distance";
  if (distanceM > T.prepareMinDistanceM && seconds <= T.prepareSeconds) {
    return state.prepareDone ? null : "prepare";
  }
  return null;
}

/**
 * Wählt die nächste Sprachansage. Reine Funktion: Zustand rein, Zustand raus.
 * Jede Stufe (prepare, distance, now) kommt pro Manöver höchstens einmal.
 * Wird eine Stufe übersprungen (z. B. schnell nah dran), gelten auch die früheren als erledigt,
 * damit nie "In 500 Metern" nach "Jetzt" kommt.
 */
export function pickAnnouncement(
  previous: AnnouncementState,
  input: AnnouncementInput,
): AnnouncementResult {
  const state =
    previous.maneuverIndex === input.maneuverIndex
      ? previous
      : { ...INITIAL_ANNOUNCEMENT_STATE, maneuverIndex: input.maneuverIndex };

  const seconds = secondsToManeuver(input.distanceM, input.speedMps);
  const trigger = chooseTrigger(state, input.distanceM, seconds);
  if (!trigger) return { state, announcement: null };

  const next: AnnouncementState = {
    ...state,
    prepareDone: true,
    distanceDone: trigger !== "prepare" ? true : state.distanceDone,
    nowDone: trigger === "now" ? true : state.nowDone,
  };
  const text = buildManeuverPhrase(input.maneuver, trigger, input.distanceM);
  return { state: next, announcement: { trigger, text } };
}

/** Welche Ansagen für das aktuelle Manöver schon gesprochen wurden. */
export interface AnnouncementState {
  /** Kennung des Manövers (Index in `leg.maneuvers`), `null` = noch keins. */
  readonly maneuverIndex: number | null;
  readonly prepareDone: boolean;
  readonly distanceDone: boolean;
  readonly nowDone: boolean;
}

export const INITIAL_ANNOUNCEMENT_STATE: AnnouncementState = {
  maneuverIndex: null,
  prepareDone: false,
  distanceDone: false,
  nowDone: false,
};

export type AnnouncementTrigger = "prepare" | "distance" | "now";

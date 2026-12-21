import type { LatLng } from "@maps/domain";

/** Ein Stopp, wie VROOM ihn braucht: nur Id und Position. */
export interface StopToOrder {
  readonly id: string;
  readonly position: LatLng;
}

export interface VroomStep {
  readonly type: "start" | "job" | "end" | "break" | "pickup" | "delivery";
  /** Bei type "job": die Job-Id aus der Anfrage (bei uns: Index in der Stopp-Liste). */
  readonly id?: number;
}

export interface VroomResponse {
  readonly code: number;
  readonly unassigned?: readonly { readonly id: number }[];
  readonly routes: readonly { readonly vehicle: number; readonly steps: readonly VroomStep[] }[];
}

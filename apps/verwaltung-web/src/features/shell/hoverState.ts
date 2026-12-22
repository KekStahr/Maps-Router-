/**
 * Regel fürs Hover-Menü: Nach einem Klick oder einer Taste im Menü ist es "festgehalten". Wird es dabei kleiner
 * (anderer Reiter), steht der Mauszeiger plötzlich daneben; das darf es nicht schließen. Geschlossen wird per
 * Mausverlassen erst, nachdem der Zeiger Menü oder Profilfeld wieder betreten hat. Escape und Klick daneben schließen immer.
 */
export interface HoverState {
  readonly pinned: boolean;
}

export type HoverEvent = "enter" | "leave" | "interact";
export type HoverAction = "cancel-close" | "schedule-close" | "none";

export const HOVER_START: HoverState = { pinned: false };

export function hoverStep(state: HoverState, event: HoverEvent): { state: HoverState; action: HoverAction } {
  if (event === "enter") return { state: { pinned: false }, action: "cancel-close" };
  if (event === "interact") return { state: { pinned: true }, action: "none" };
  return { state, action: state.pinned ? "none" : "schedule-close" };
}

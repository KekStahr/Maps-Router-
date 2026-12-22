import { describe, expect, it } from "vitest";
import { HOVER_START, hoverStep, type HoverEvent } from "./hoverState";

const run = (events: HoverEvent[]) => {
  let state = HOVER_START;
  const actions = events.map((e) => {
    const r = hoverStep(state, e);
    state = r.state;
    return r.action;
  });
  return { state, actions };
};

describe("hoverStep", () => {
  it("schließt nach Hover-Öffnen beim Verlassen", () => {
    expect(run(["enter", "leave"]).actions).toEqual(["cancel-close", "schedule-close"]);
  });
  it("schließt nicht, wenn nach einem Klick der Zeiger draußen steht (Reiter wurde kleiner)", () => {
    expect(run(["enter", "interact", "leave"]).actions).toEqual(["cancel-close", "none", "none"]);
  });
  it("auch mehrere Verlassen-Ereignisse nacheinander schließen nicht", () => {
    expect(run(["interact", "leave", "leave"]).actions).toEqual(["none", "none", "none"]);
  });
  it("schließt wieder, nachdem der Zeiger neu hineingefahren und dann gegangen ist", () => {
    expect(run(["interact", "leave", "enter", "leave"]).actions).toEqual(["none", "none", "cancel-close", "schedule-close"]);
  });
  it("Tastatur im Menü hält es genauso fest", () => {
    expect(run(["enter", "interact", "enter", "interact", "leave"]).state.pinned).toBe(true);
  });
});

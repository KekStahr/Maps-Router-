import { expect, it } from "vitest";
import { buildPlanView } from "./planView";

const s = (id: string, arrive: string, start: string, leave: string, waitS = 0, lateS = 0) => ({ id, arriveAt: arrive, startAt: start, leaveAt: leave, waitS, lateS });
const label = (id: string) => `Kunde ${id}`;

it("ohne schedule gibt es keine Zeiten", () => {
  expect(buildPlanView({ order: ["a"] }, label, undefined)).toBeUndefined();
});

it("rechnet Warten, Arbeit und Verspätung in Minuten", () => {
  const view = buildPlanView(
    { order: ["a", "b"], schedule: [s("a", "2026-12-22T07:00:00Z", "2026-12-22T07:30:00Z", "2026-12-22T08:30:00Z", 1800), s("b", "2026-12-22T09:00:00Z", "2026-12-22T09:00:00Z", "2026-12-22T10:00:00Z", 0, 600)] },
    label,
    undefined,
  )!;
  expect(view.rows[0]).toMatchObject({ label: "Kunde a", waitMin: 30, workMin: 60, missed: false });
  expect(view.rows[1]).toMatchObject({ lateMin: 10, missed: true });
  expect(view.endAt).toBe("2026-12-22T10:00:00Z");
});

it("meldet Schichtende aus Warnung oder aus der Zeit", () => {
  const schedule = [s("a", "2026-12-22T14:00:00Z", "2026-12-22T14:00:00Z", "2026-12-22T16:00:00Z")];
  expect(buildPlanView({ order: ["a"], schedule }, label, "2026-12-22T15:30:00Z")!.overShift).toBe(true);
  expect(buildPlanView({ order: ["a"], schedule }, label, "2026-12-22T17:00:00Z")!.overShift).toBe(false);
  expect(buildPlanView({ order: ["a"], schedule, warnings: [{ kind: "shift" }] }, label, undefined)!.overShift).toBe(true);
});

it("nimmt Fenster-Warnungen des Gateways", () => {
  const view = buildPlanView({ order: ["a"], schedule: [s("a", "2026-12-22T07:00:00Z", "2026-12-22T07:00:00Z", "2026-12-22T08:00:00Z")], warnings: [{ kind: "window", stopId: "a" }] }, label, undefined)!;
  expect(view.rows[0]!.missed).toBe(true);
});

it("reicht die Ankunft am Ziel durch", () => {
  const schedule = [s("a", "2026-12-22T07:00:00Z", "2026-12-22T07:00:00Z", "2026-12-22T08:00:00Z")];
  expect(buildPlanView({ order: ["a"], schedule, endArrival: "2026-12-22T09:10:00Z" }, label, undefined)!.endArrival).toBe("2026-12-22T09:10:00Z");
  expect(buildPlanView({ order: ["a"], schedule }, label, undefined)).not.toHaveProperty("endArrival");
});

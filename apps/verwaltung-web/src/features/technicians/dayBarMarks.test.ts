import { expect, it } from "vitest";
import type { FullTour } from "../../data/rows";
import { dayBarMarks } from "./dayBarMarks";

const tour = {
  stops: [
    { status: "erledigt", arrived_at: "2026-12-22T08:30:00Z", eta_at: null, planned_at: null },
    { status: "offen", arrived_at: null, eta_at: "2026-12-22T11:00:00Z", planned_at: "2026-12-22T10:00:00Z" },
    { status: "offen", arrived_at: null, eta_at: null, planned_at: null },
  ],
} as unknown as FullTour;

it("setzt Stopps und jetzt auf die Schicht", () => {
  const marks = dayBarMarks(tour, "2026-12-22T07:00:00Z", "2026-12-22T15:00:00Z", Date.parse("2026-12-22T09:00:00Z"));
  expect(marks.now).toBe(0.25);
  expect(marks.ticks).toEqual([
    { at: 0.1875, kind: "done" },
    { at: 0.5, kind: "late" },
  ]);
});

it("begrenzt auf die Leiste", () => {
  expect(dayBarMarks(undefined, "2026-12-22T07:00:00Z", "2026-12-22T15:00:00Z", Date.parse("2026-12-22T20:00:00Z")).now).toBe(1);
});

import type { StopStatus } from "@maps/domain";
import { expect, test } from "vitest";
import { isTracking, tourPhase, type TourProgress } from "./tourPhase";

const stop = (status: StopStatus, arrived_at: string | null = null) => ({ status, arrived_at });
const at = "2026-12-21T12:00:00Z";
const done = [stop("erledigt", at)];

test.each<[string, TourProgress | undefined, string, boolean]>([
  ["keine Tour", undefined, "none", false],
  ["leere Tour", { stops: [], day_end: null }, "none", false],
  ["geplant", { stops: [stop("offen")], day_end: null }, "ready", false],
  ["unterwegs", { stops: [stop("unterwegs"), stop("offen")], day_end: null }, "driving", true],
  ["beim Kunden", { stops: [stop("unterwegs", at)], day_end: null }, "at-stop", true],
  ["zwischen zwei Kunden", { stops: [...done, stop("offen")], day_end: null }, "between-stops", true],
  ["alle fertig", { stops: done, day_end: null }, "choose-day-end", true],
  ["nach Hause", { stops: done, day_end: { choice: "nach-hause", arrived_at: null } }, "heading-home", false],
  ["zur Filiale", { stops: done, day_end: { choice: "filiale", arrived_at: null } }, "heading-branch", true],
  ["an der Filiale", { stops: done, day_end: { choice: "filiale", arrived_at: at } }, "finished", false],
])("%s", (_name, tour, phase, tracking) => {
  expect(tourPhase(tour)).toBe(phase);
  expect(isTracking(tourPhase(tour))).toBe(tracking);
});

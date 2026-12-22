import { describe, expect, it } from "vitest";
import type { FullTour, LiveRow } from "../../data/rows";
import { liveState } from "./liveState";

const now = Date.parse("2026-12-22T10:00:00Z");
const row = (extra: Partial<LiveRow> = {}): LiveRow => ({
  technician_id: "t",
  lat: 50,
  lng: 7,
  heading: null,
  speed_mps: 10,
  updated_at: "2026-12-22T09:59:30Z",
  paused_at: null,
  ...extra,
});
const tour = (eta: string, planned: string): FullTour =>
  ({
    stops: [{ status: "offen", eta_at: eta, planned_at: planned }],
    day_end: null,
  }) as unknown as FullTour;

describe("liveState", () => {
  it("fährt, wenn die Position frisch ist und er sich bewegt", () => {
    expect(liveState(undefined, row(), now).kind).toBe("moving");
  });
  it("wartet, wenn er steht oder Pause hat", () => {
    expect(liveState(undefined, row({ speed_mps: 0 }), now).kind).toBe("waiting");
    expect(liveState(undefined, row({ paused_at: "2026-12-22T09:00:00Z", lat: null, lng: null }), now)).toMatchObject({ kind: "waiting", word: "Pause" });
  });
  it("verspätet geht vor allem anderen, ab 15 Minuten", () => {
    expect(liveState(tour("2026-12-22T10:20:00Z", "2026-12-22T10:00:00Z"), row(), now).kind).toBe("late");
    expect(liveState(tour("2026-12-22T10:10:00Z", "2026-12-22T10:00:00Z"), row(), now).kind).toBe("moving");
  });
  it("unbekannt bei alter oder fehlender Position", () => {
    expect(liveState(undefined, row({ updated_at: "2026-12-22T09:50:00Z" }), now).word).toBe("Position nicht aktuell");
    expect(liveState(undefined, undefined, now).kind).toBe("idle");
  });
});

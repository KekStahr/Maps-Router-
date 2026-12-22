import { describe, expect, it } from "vitest";
import { canRequestRoute, REROUTE_PAUSE_MS } from "./rerouteGate";

describe("canRequestRoute", () => {
  it("erlaubt die erste Anfrage", () => {
    expect(canRequestRoute({ inFlight: false, lastFailureAt: undefined, nowMs: 1000 })).toBe(true);
  });
  it("blockt, solange eine Anfrage läuft", () => {
    expect(canRequestRoute({ inFlight: true, lastFailureAt: undefined, nowMs: 1000 })).toBe(false);
  });
  it("wartet nach einem Fehler", () => {
    expect(canRequestRoute({ inFlight: false, lastFailureAt: 1000, nowMs: 1000 + REROUTE_PAUSE_MS - 1 })).toBe(false);
    expect(canRequestRoute({ inFlight: false, lastFailureAt: 1000, nowMs: 1000 + REROUTE_PAUSE_MS })).toBe(true);
  });
});

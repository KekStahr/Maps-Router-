import { describe, expect, it } from "vitest";
import { computeStopEtas, shouldSendEtas, STAY_MINUTES } from "./etaReport";

const NOW = Date.UTC(2026, 0, 5, 10, 0, 0);
const at = (minutes: number) => new Date(NOW + minutes * 60_000).toISOString();

describe("computeStopEtas", () => {
  it("rechnet Fahrzeiten und den Aufenthalt zwischen den Stopps", () => {
    const etas = computeStopEtas(NOW, ["a", "b", "c"], [10 * 60, 20 * 60, 5 * 60]);
    expect(etas).toEqual([
      { id: "a", eta_at: at(10) },
      { id: "b", eta_at: at(10 + STAY_MINUTES + 20) },
      { id: "c", eta_at: at(10 + STAY_MINUTES + 20 + STAY_MINUTES + 5) },
    ]);
  });
  it("lässt Stopps ohne Fahrzeit weg", () => {
    expect(computeStopEtas(NOW, ["a", "b"], [60])).toHaveLength(1);
  });
});

describe("shouldSendEtas", () => {
  const sent = [{ id: "a", eta_at: at(10) }];
  it("meldet beim ersten Mal", () => {
    expect(shouldSendEtas({ nowMs: NOW, lastSentAt: undefined, lastSent: [], next: sent })).toBe(true);
  });
  it("wartet mindestens eine Minute", () => {
    const next = [{ id: "a", eta_at: at(20) }];
    expect(shouldSendEtas({ nowMs: NOW + 30_000, lastSentAt: NOW, lastSent: sent, next })).toBe(false);
  });
  it("meldet erst ab 2 Minuten Verschiebung", () => {
    const small = [{ id: "a", eta_at: at(11) }];
    const big = [{ id: "a", eta_at: at(12) }];
    expect(shouldSendEtas({ nowMs: NOW + 61_000, lastSentAt: NOW, lastSent: sent, next: small })).toBe(false);
    expect(shouldSendEtas({ nowMs: NOW + 61_000, lastSentAt: NOW, lastSent: sent, next: big })).toBe(true);
  });
  it("meldet, wenn ein neuer Stopp dazukam", () => {
    const next = [...sent, { id: "b", eta_at: at(40) }];
    expect(shouldSendEtas({ nowMs: NOW + 61_000, lastSentAt: NOW, lastSent: sent, next })).toBe(true);
  });
});

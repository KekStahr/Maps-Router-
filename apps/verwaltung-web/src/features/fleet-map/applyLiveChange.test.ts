import { describe, expect, it } from "vitest";
import type { LiveRow } from "../../data/rows";
import { applyLiveChange, hasPosition, toLiveMap } from "./applyLiveChange";

const row = (id: string, lat: number | null = 50, lng: number | null = 7, paused_at: string | null = null): LiveRow => ({
  technician_id: id,
  lat,
  lng,
  heading: null,
  speed_mps: null,
  updated_at: "2026-12-21T10:00:00Z",
  paused_at,
});

describe("applyLiveChange", () => {
  it("INSERT und UPDATE setzen die Zeile", () => {
    const a = applyLiveChange(toLiveMap([]), { eventType: "INSERT", new: row("a"), old: {} });
    const b = applyLiveChange(a, { eventType: "UPDATE", new: { ...row("a"), lat: 51 }, old: {} });
    expect(b.get("a")?.lat).toBe(51);
    expect(a.get("a")?.lat).toBe(50);
  });

  it("DELETE kennt nur den Schlüssel", () => {
    const start = toLiveMap([row("a"), row("b")]);
    const next = applyLiveChange(start, { eventType: "DELETE", new: {}, old: { technician_id: "a" } });
    expect([...next.keys()]).toEqual(["b"]);
  });

  it("Position aus (null) entfernt die Zeile", () => {
    const start = toLiveMap([row("a")]);
    const next = applyLiveChange(start, { eventType: "UPDATE", new: row("a", null, null), old: {} });
    expect(next.size).toBe(0);
    expect(toLiveMap([row("x", null, null)]).size).toBe(0);
  });

  it("Pause bleibt als Zeile ohne Ort, ist aber kein Auto", () => {
    const paused = row("a", null, null, "2026-12-21T10:05:00Z");
    const map = applyLiveChange(toLiveMap([row("a")]), { eventType: "UPDATE", new: paused, old: {} });
    expect(map.get("a")?.paused_at).not.toBeNull();
    expect(hasPosition(map.get("a"))).toBe(false);
    expect(hasPosition(row("b"))).toBe(true);
  });

  it("ignoriert kaputte Ereignisse", () => {
    const start = toLiveMap([row("a")]);
    expect(applyLiveChange(start, { eventType: "DELETE", new: {}, old: {} })).toBe(start);
    expect(applyLiveChange(start, { eventType: "INSERT", new: {}, old: {} })).toBe(start);
  });
});

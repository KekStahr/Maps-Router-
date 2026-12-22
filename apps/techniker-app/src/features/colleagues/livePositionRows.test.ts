import { describe, expect, it } from "vitest";
import { applyLivePayload, visibleColleagues, type LiveRow } from "./livePositionRows";

const NOW = Date.UTC(2026, 0, 5, 10, 0, 0);
const iso = (minutesAgo: number) => new Date(NOW - minutesAgo * 60_000).toISOString();
const row = (id: string, minutesAgo = 1, lat: number | null = 50, lng: number | null = 8): LiveRow => ({
  technician_id: id,
  lat,
  lng,
  updated_at: iso(minutesAgo),
});

describe("applyLivePayload", () => {
  it("ersetzt eine Zeile bei UPDATE und fügt bei INSERT hinzu", () => {
    const updated = applyLivePayload([row("a")], { eventType: "UPDATE", new: row("a", 0, 51, 9), old: {} });
    expect(updated).toHaveLength(1);
    expect(updated[0]?.lat).toBe(51);
    expect(applyLivePayload(updated, { eventType: "INSERT", new: row("b"), old: {} })).toHaveLength(2);
  });
  it("löscht bei DELETE anhand der technician_id in old", () => {
    const rows = applyLivePayload([row("a"), row("b")], { eventType: "DELETE", new: {}, old: { technician_id: "a" } });
    expect(rows.map((r) => r.technician_id)).toEqual(["b"]);
  });
  it("ignoriert kaputte Meldungen", () => {
    expect(applyLivePayload([row("a")], { eventType: "INSERT", new: {}, old: {} })).toHaveLength(1);
  });
});

describe("visibleColleagues", () => {
  it("blendet mich selbst, alte Zeilen und abgeschaltete Positionen aus", () => {
    const rows = [row("me"), row("old", 11), row("off", 1, null, null), row("ok", 9)];
    expect(visibleColleagues(rows, "me", NOW).map((c) => c.id)).toEqual(["ok"]);
  });
});

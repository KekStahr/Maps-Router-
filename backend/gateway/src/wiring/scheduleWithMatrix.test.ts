import { describe, expect, it } from "vitest";
import { scheduleWithMatrix } from "./scheduleWithMatrix";

const p = (lat: number) => ({ lat, lng: 7 });
const H = 3600_000;
const departAt = Date.parse("2026-12-23T07:00:00Z");
// Start 0, a bei 30 (weit), b bei 5 (nah, früher Termin).
const pos = [0, 30, 5];
const provider = {
  matrix: async (points: readonly { lat: number }[]) => {
    const durationsS = points.map((x) => points.map((y) => Math.abs(x.lat - y.lat) * 60));
    return { durationsS, distancesM: durationsS };
  },
};
const stops = [
  { id: "a", position: p(pos[1] as number), serviceS: 3600 },
  { id: "b", position: p(pos[2] as number), serviceS: 3600, window: { fromMs: departAt, toMs: departAt + 600_000 } },
];
const options = { departAt, breakS: 0, mode: "auto" as const };

describe("scheduleWithMatrix", () => {
  it("auto: wählt die Reihenfolge, die den Termin hält, und meldet Ids", async () => {
    const r = await scheduleWithMatrix(provider)(p(0), stops, options);
    expect(r.order).toEqual(["b", "a"]);
    expect(r.warnings).toEqual([]);
    expect(r.schedule.map((s) => s.id)).toEqual(["b", "a"]);
    expect(r.endAt).toBe(departAt + 150 * 60_000);
  });

  it("manuell: Reihenfolge bleibt, verpasster Termin wird gemeldet", async () => {
    const r = await scheduleWithMatrix(provider)(p(0), stops, { ...options, mode: "manuell" });
    expect(r.order).toEqual(["a", "b"]);
    expect(r.warnings).toEqual([{ kind: "window", stopId: "b" }]);
  });

  it("Schichtende überschritten -> shift-Warnung", async () => {
    const r = await scheduleWithMatrix(provider)(p(0), stops, { ...options, shiftEndMs: departAt + H });
    expect(r.warnings).toContainEqual({ kind: "shift" });
  });
});

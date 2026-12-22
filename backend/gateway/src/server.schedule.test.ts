import { describe, expect, it, vi } from "vitest";
import { fakeServices, setup, start } from "./testApp";

const stops = [{ id: "a", position: start }, { id: "b", position: start }];
const departAt = "2026-12-23T07:30:00.000Z";

describe("POST /optimize mit Zeitplan", () => {
  it("rechnet Millisekunden in ISO um und reicht Dauer, Termin, Schicht und Pause weiter", async () => {
    const schedule = vi.fn(async (_s, _stops, o) => ({
      order: ["b", "a"],
      schedule: [{ id: "b", arriveAt: o.departAt, startAt: o.departAt + 1000, leaveAt: o.departAt + 2000, waitS: 1, lateS: 0 }],
      endAt: o.departAt + 2000,
      warnings: [{ kind: "window" as const, stopId: "b" }, { kind: "shift" as const }],
    }));
    const { post } = await setup(fakeServices({ schedule }));
    const res = await post("/optimize", {
      start,
      stops: [{ ...stops[0], serviceMinutes: 45, windowFrom: "2026-12-23T09:00:00Z", windowTo: "2026-12-23T11:00:00Z" }, stops[1]],
      departAt,
      shiftEnd: "2026-12-23T15:30:00Z",
      breakMinutes: 30,
    });
    expect(await res.json()).toEqual({
      order: ["b", "a"],
      schedule: [{ id: "b", arriveAt: departAt, startAt: "2026-12-23T07:30:01.000Z", leaveAt: "2026-12-23T07:30:02.000Z", waitS: 1, lateS: 0 }],
      endAt: "2026-12-23T07:30:02.000Z",
      warnings: [{ kind: "window", stopId: "b" }, { kind: "shift" }],
    });
    const [, sent, options] = schedule.mock.calls[0] as unknown as [unknown, { serviceS: number; window?: unknown }[], object];
    expect(sent[0]).toMatchObject({ id: "a", serviceS: 2700, window: { fromMs: Date.parse("2026-12-23T09:00:00Z"), toMs: Date.parse("2026-12-23T11:00:00Z") } });
    expect(sent[1]).toMatchObject({ id: "b", serviceS: 75 * 60 });
    expect(sent[1]).not.toHaveProperty("window");
    expect(options).toEqual({ departAt: Date.parse(departAt), breakS: 1800, mode: "auto", shiftEndMs: Date.parse("2026-12-23T15:30:00Z") });
  });

  it("mode manuell wird weitergereicht", async () => {
    const schedule = vi.fn(fakeServices().schedule);
    const { post } = await setup(fakeServices({ schedule }));
    const res = await post("/optimize", { start, stops, departAt, mode: "manuell" });
    expect((await res.json()).order).toEqual(["a", "b"]);
    expect(schedule.mock.calls[0]?.[2]).toMatchObject({ mode: "manuell", breakS: 0 });
  });

  it("end wird weitergereicht und endArrival als ISO geliefert; ohne end fehlt das Feld", async () => {
    const schedule = vi.fn(async (_s, _stops, o) => ({ order: ["a", "b"], schedule: [], endAt: o.departAt, ...(o.end && { endArrival: o.departAt + 600_000 }), warnings: [] }));
    const { post } = await setup(fakeServices({ schedule }));
    const end = { lat: 50.1, lng: 8.6 };
    const body = await (await post("/optimize", { start, stops, departAt, end })).json();
    expect(body.endArrival).toBe("2026-12-23T07:40:00.000Z");
    expect(schedule.mock.calls[0]?.[2]).toMatchObject({ end });
    expect(await post("/optimize", { start, stops, end })).toHaveProperty("status", 400);
    expect(await post("/optimize", { start, stops, departAt, end: { lat: 95, lng: 8 } })).toHaveProperty("status", 400);
    const plain = await (await post("/optimize", { start, stops, departAt })).json();
    expect(plain).not.toHaveProperty("endArrival");
  });

  it("ohne departAt bleibt die Antwort { order } und der Zeitplan wird nicht gerufen", async () => {
    const schedule = vi.fn(fakeServices().schedule);
    const { post } = await setup(fakeServices({ schedule }));
    expect(await (await post("/optimize", { start, stops })).json()).toEqual({ order: ["b", "a"] });
    expect(schedule).not.toHaveBeenCalled();
  });

  it.each([
    ["Zeitangaben ohne departAt", { shiftEnd: departAt }],
    ["mode ohne departAt", { mode: "manuell" }],
    ["ungültiges Datum", { departAt: "morgen" }],
    ["Pause zu lang", { departAt, breakMinutes: 121 }],
    ["unbekannter mode", { departAt, mode: "egal" }],
    ["Dauer zu kurz", { departAt, stops: [{ ...stops[0], serviceMinutes: 4 }] }],
    ["Dauer zu lang", { departAt, stops: [{ ...stops[0], serviceMinutes: 481 }] }],
    ["Terminende vor Beginn", { departAt, stops: [{ ...stops[0], windowFrom: "2026-12-23T11:00:00Z", windowTo: "2026-12-23T09:00:00Z" }] }],
    ["unbekanntes Feld am Stopp", { departAt, stops: [{ ...stops[0], extra: 1 }] }],
  ])("lehnt ab: %s", async (_name, extra) => {
    const schedule = vi.fn(fakeServices().schedule);
    const { post } = await setup(fakeServices({ schedule }));
    const res = await post("/optimize", { start, stops, ...extra });
    expect(res.status).toBe(400);
    expect(schedule).not.toHaveBeenCalled();
  });
});

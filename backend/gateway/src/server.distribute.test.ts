import { describe, expect, it, vi } from "vitest";
import { fakeServices, setup, start } from "./testApp";

const technician = { id: "t1", start, shiftStart: "2026-12-23T07:30:00Z", shiftEnd: "2026-12-23T15:30:00Z" };
const stop = { id: "s1", lat: 50.9, lng: 7.1, serviceMinutes: 45 };
const body = { day: "2026-12-23", technicians: [technician], stops: [stop] };
const many = <T extends { id: string }>(item: T, n: number) => Array.from({ length: n }, (_, i) => ({ ...item, id: `${item.id}-${i}` }));

describe("POST /distribute", () => {
  it("reicht Parken, Pause, Termin und Endpunkt weiter und liefert ISO-Zeiten", async () => {
    const departAt = Date.parse(technician.shiftStart);
    const distribute = vi.fn(async () => ({
      assignments: [{
        technicianId: "t1", order: ["s1"], workMinutes: 61, endAt: departAt + 3_600_000, endArrivalAt: departAt + 3_660_000,
        schedule: [{ id: "s1", arriveAt: departAt + 600_000, startAt: departAt + 900_000, leaveAt: departAt + 3_600_000, waitS: 300, lateS: 0 }],
      }],
      unassigned: [{ stopId: "s2", reason: "window" as const }],
    }));
    const { post } = await setup(fakeServices({ distribute }));
    const end = { lat: 50.1, lng: 8.6 };
    const res = await post("/distribute", {
      ...body,
      parkingMinutes: 5,
      technicians: [{ ...technician, end, breakMinutes: 30 }],
      stops: [{ ...stop, windowFrom: "2026-12-23T08:00:00Z" }, { ...stop, id: "s2" }],
    });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      assignments: [{
        technicianId: "t1", order: ["s1"], workMinutes: 61, endAt: "2026-12-23T08:30:00.000Z", endArrival: "2026-12-23T08:31:00.000Z",
        schedule: [{ id: "s1", arriveAt: "2026-12-23T07:40:00.000Z", startAt: "2026-12-23T07:45:00.000Z", leaveAt: "2026-12-23T08:30:00.000Z", waitS: 300, lateS: 0 }],
      }],
      unassigned: [{ stopId: "s2", reason: "window" }],
    });
    const [techs, stops] = distribute.mock.calls[0] as unknown as [unknown[], unknown[]];
    expect(techs).toEqual([{ id: "t1", start, end, shiftStartMs: departAt, shiftEndMs: Date.parse(technician.shiftEnd), breakS: 1800 }]);
    expect(stops).toEqual([
      { id: "s1", position: { lat: 50.9, lng: 7.1 }, serviceS: 50 * 60, window: { fromMs: Date.parse("2026-12-23T08:00:00Z"), toMs: Infinity } },
      { id: "s2", position: { lat: 50.9, lng: 7.1 }, serviceS: 50 * 60 },
    ]);
  });

  it.each([
    ["11 Techniker", { technicians: many(technician, 11) }],
    ["61 Stopps", { stops: many(stop, 61) }],
    ["kein Tag", { day: "morgen" }],
    ["Schichtende vor Beginn", { technicians: [{ ...technician, shiftEnd: "2026-12-23T07:00:00Z" }] }],
    ["doppelte Stopp-Id", { stops: [stop, stop] }],
    ["doppelte Techniker-Id", { technicians: [technician, technician] }],
    ["Dauer fehlt", { stops: [{ id: "x", lat: 50, lng: 7 }] }],
    ["Parken zu lang", { parkingMinutes: 61 }],
    ["Terminende vor Beginn", { stops: [{ ...stop, windowFrom: "2026-12-23T11:00:00Z", windowTo: "2026-12-23T09:00:00Z" }] }],
  ])("lehnt ab: %s", async (_name, extra) => {
    const distribute = vi.fn(fakeServices().distribute);
    const { post } = await setup(fakeServices({ distribute }));
    expect((await post("/distribute", { ...body, ...extra })).status).toBe(400);
    expect(distribute).not.toHaveBeenCalled();
  });

  it("10 Techniker und 60 Stopps sind erlaubt", async () => {
    const { post } = await setup();
    expect((await post("/distribute", { ...body, technicians: many(technician, 10), stops: many(stop, 60) })).status).toBe(200);
  });

  it("teilt sich Mengen- und Gleichzeitigkeitsgrenze mit /optimize", async () => {
    let release: () => void = () => {};
    const distribute = vi.fn(() => new Promise<{ assignments: never[]; unassigned: never[] }>((resolve) => (release = () => resolve({ assignments: [], unassigned: [] }))));
    const { post } = await setup(fakeServices({ distribute }));
    const first = post("/distribute", body);
    await vi.waitFor(() => expect(distribute).toHaveBeenCalled());
    expect((await post("/optimize", { start, stops: [{ id: "a", position: start }] })).status).toBe(429);
    release();
    expect((await first).status).toBe(200);
    // Zusammen 10 pro Minute: 1 + 1 (abgewiesen, zählt trotzdem) + 8, die nächste ist zu viel.
    for (let i = 0; i < 8; i++) expect((await post("/optimize", { start, stops: [{ id: "a", position: start }] })).status).toBe(200);
    expect((await post("/distribute", body)).status).toBe(429);
  });

  it("ohne Anmeldung 401", async () => {
    const { app } = await setup();
    expect((await app.request("/distribute", { method: "POST", body: JSON.stringify(body) })).status).toBe(401);
  });
});

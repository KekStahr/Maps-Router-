import type { StopRow } from "@maps/backend-client";
import { describe, expect, it } from "vitest";
import { toStops } from "./toStops";

const row = (over: Partial<StopRow> & { id: string; position: number }): StopRow => ({
  tour_id: "t",
  label: "L",
  address: "A",
  lat: 50,
  lng: 8,
  status: "offen",
  note: null,
  phone: null,
  arrived_at: null,
  eta_at: null,
  planned_at: null,
  done_note: null,
  window_from: null,
  window_to: null,
  service_minutes: null,
  device: null,
  floor: null,
  attempts: 0,
  last_unreachable_at: null,
  outcome_note: null,
  ...over,
});

describe("toStops", () => {
  it("sortiert nach Position und lässt leere Felder weg", () => {
    const stops = toStops([row({ id: "b", position: 1 }), row({ id: "a", position: 0, note: "Klingel defekt", phone: "0221 123" })]);
    expect(stops.map((s) => s.id)).toEqual(["a", "b"]);
    expect(stops[0]).toMatchObject({ note: "Klingel defekt", phone: "0221 123", position: { lat: 50, lng: 8 } });
    expect("note" in stops[1]!).toBe(false);
  });
  it("übernimmt arrived_at", () => {
    expect(toStops([row({ id: "a", position: 0, arrived_at: "2026-01-05T10:00:00Z" })])[0]?.arrivedAt).toBe("2026-01-05T10:00:00Z");
    expect(toStops([row({ id: "b", position: 0 })])[0]?.arrivedAt).toBeNull();
  });
});

describe("toStops Termin und Gerät", () => {
  it("übernimmt Termin und Gerät, wenn vorhanden", () => {
    const s = toStops([row({ id: "a", position: 0, window_from: "2026-01-05T13:00:00Z", window_to: "2026-01-05T15:00:00Z", device: "herd" })])[0]!;
    expect(s).toMatchObject({ windowFrom: "2026-01-05T13:00:00Z", windowTo: "2026-01-05T15:00:00Z", device: "herd" });
    const bare = toStops([row({ id: "b", position: 0 })])[0]!;
    expect("device" in bare || "windowFrom" in bare).toBe(false);
  });
});

describe("toStops Etage", () => {
  it("übernimmt die Etage getrimmt, leer fehlt", () => {
    expect(toStops([row({ id: "a", position: 0, floor: " 3. OG " })])[0]?.floor).toBe("3. OG");
    expect("floor" in toStops([row({ id: "b", position: 0, floor: "  " })])[0]!).toBe(false);
    expect("floor" in toStops([row({ id: "c", position: 0 })])[0]!).toBe(false);
  });
});

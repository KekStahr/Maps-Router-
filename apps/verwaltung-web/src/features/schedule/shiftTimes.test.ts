import { describe, expect, it } from "vitest";
import { berlinIso, departAt, hhmm, minutesOf, serviceMinutesFor, shiftOf } from "./shiftTimes";

const company = {
  shift_start: "07:30:00",
  shift_end: "16:30:00",
  break_minutes: 30,
  service_minutes: 75,
  parking_minutes: 5,
};

describe("berlinIso", () => {
  it("rechnet Winter- und Sommerzeit", () => {
    expect(berlinIso("2026-12-22", "07:30")).toBe("2026-12-22T06:30:00.000Z");
    expect(berlinIso("2026-07-01", "07:30")).toBe("2026-07-01T05:30:00.000Z");
  });
  it("trifft den Tag der Zeitumstellung", () => {
    expect(berlinIso("2026-03-29", "12:00")).toBe("2026-03-29T10:00:00.000Z");
  });
});

describe("shiftOf", () => {
  it("nimmt die eigene Schicht, sonst die der Firma", () => {
    expect(shiftOf({ shift_start: null, shift_end: null }, company)).toEqual({ start: "07:30", end: "16:30", own: false });
    expect(shiftOf({ shift_start: "06:00:00", shift_end: "14:00:00" }, company)).toEqual({ start: "06:00", end: "14:00", own: true });
  });
});

describe("minutesOf", () => {
  it("eigene Angabe vor Firmenvorgabe, leer = Firma", () => {
    expect(minutesOf({ break_minutes: null, service_minutes: null }, company)).toEqual({ breakMinutes: 30, serviceMinutes: 75 });
    expect(minutesOf({ break_minutes: 0, service_minutes: 45 }, company)).toEqual({ breakMinutes: 0, serviceMinutes: 45 });
  });
});

describe("serviceMinutesFor", () => {
  it("eigene Dauer am Stopp vor der Vorgabe, plus Parken", () => {
    expect(serviceMinutesFor({ serviceMinutes: 30 }, 75, 5)).toBe(35);
    expect(serviceMinutesFor({ serviceMinutes: null }, 75, 5)).toBe(80);
    expect(serviceMinutesFor({ serviceMinutes: null }, 45, 0)).toBe(45);
  });
});

describe("departAt", () => {
  it("jetzt, wenn der Schichtbeginn vorbei ist", () => {
    const start = "2026-12-22T06:30:00.000Z";
    expect(departAt(start, Date.parse("2026-12-22T05:00:00Z"))).toBe(start);
    expect(departAt(start, Date.parse("2026-12-22T08:00:00Z"))).toBe("2026-12-22T08:00:00.000Z");
  });
  it("hhmm kürzt", () => expect(hhmm("07:30:00")).toBe("07:30"));
});

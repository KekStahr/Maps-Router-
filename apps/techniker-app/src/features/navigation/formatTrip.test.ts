import { describe, expect, it } from "vitest";
import { formatArrival, formatDistance, formatRemainingTime } from "./formatTrip";

describe("formatArrival", () => {
  it("addiert die Restzeit zur Uhrzeit", () => {
    const now = new Date(2026, 0, 5, 14, 20).getTime();
    expect(formatArrival(now, 15 * 60)).toBe("14:35");
  });
  it("füllt Stunden und Minuten mit Null auf", () => {
    const now = new Date(2026, 0, 5, 8, 0).getTime();
    expect(formatArrival(now, 5 * 60)).toBe("08:05");
  });
});

describe("formatRemainingTime", () => {
  it("zeigt Minuten und Stunden", () => {
    expect(formatRemainingTime(12 * 60)).toBe("12 Min");
    expect(formatRemainingTime(65 * 60)).toBe("1 Std 5 Min");
  });
  it("zeigt nie weniger als eine Minute", () => {
    expect(formatRemainingTime(5)).toBe("1 Min");
  });
});

describe("formatDistance", () => {
  it("rundet nah in 10-m-, bis 1 km in 50-m-Schritten", () => {
    expect(formatDistance(83)).toBe("80 m");
    expect(formatDistance(430)).toBe("450 m");
  });
  it("zeigt Kilometer mit Komma, ab 10 km ohne Nachkomma", () => {
    expect(formatDistance(1520)).toBe("1,5 km");
    expect(formatDistance(12400)).toBe("12 km");
  });
});

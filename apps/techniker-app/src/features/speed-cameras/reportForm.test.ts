import { describe, expect, it } from "vitest";
import { canReport, EMPTY_REPORT, isStill, reportErrorText } from "./reportForm";

const full = { kind: "fest", spot: { lat: 51, lng: 7 } } as const;

describe("canReport", () => {
  it("braucht Art und Stelle", () => {
    expect(canReport(EMPTY_REPORT, 0, false)).toBe(false);
    expect(canReport({ kind: "fest", spot: null }, 0, false)).toBe(false);
    expect(canReport({ kind: null, spot: full.spot }, 0, false)).toBe(false);
    expect(canReport(full, 0, false)).toBe(true);
  });
  it("ist aus, solange gespeichert wird", () => expect(canReport(full, 0, true)).toBe(false));
  it("ist über 10 km/h aus, bei unbekanntem Tempo an", () => {
    expect(canReport(full, 10 / 3.6, false)).toBe(true);
    expect(canReport(full, 10.5 / 3.6, false)).toBe(false);
    expect(canReport(full, undefined, false)).toBe(true);
    expect(isStill(20)).toBe(false);
  });
});

describe("reportErrorText", () => {
  it("übersetzt die Fehler der Datenbank", () => {
    expect(reportErrorText({ code: "42501" })).toMatch(/nicht freigegeben/);
    expect(reportErrorText({ code: "PT429" })).toMatch(/sehr viele/);
    expect(reportErrorText({ code: "PT409" })).toMatch(/schon gemeldet/);
    expect(reportErrorText(new TypeError("Network request failed"))).toMatch(/Keine Verbindung/);
    expect(reportErrorText({ code: "XX", message: "boom" })).toMatch(/nicht geklappt/);
  });
});

import { describe, expect, it } from "vitest";
import type { AppStop } from "../tour/toStops";
import { DAY_END_KEY, cardHint, cardTime, cardWidth, carouselItems, currentStopId, needsSkipConfirm, resolveFocus, statusLabel } from "./dayPlan";

const stop = (id: string, status: AppStop["status"], over: Partial<AppStop> = {}): AppStop => ({
  id,
  label: id,
  address: id,
  position: { lat: 50, lng: 8 },
  status,
  arrivedAt: null,
  ...over,
});

describe("carouselItems", () => {
  it("Erledigte und Übersprungene links, Rest in Reihenfolge, Tagesende zuletzt; Nummer bleibt die Tour-Position", () => {
    const items = carouselItems([stop("a", "offen"), stop("b", "erledigt"), stop("c", "uebersprungen"), stop("d", "offen")]);
    expect(items.map((i) => i.key)).toEqual(["b", "c", "a", "d", DAY_END_KEY]);
    expect(items.map((i) => (i.kind === "stop" ? i.number : 0))).toEqual([2, 3, 1, 4, 0]);
  });
  it("Fertige sind nicht antippbar, nicht erreichte schon; der aktuelle ist markiert", () => {
    const items = carouselItems([stop("a", "erledigt"), stop("b", "unterwegs"), stop("c", "nicht-erreicht"), stop("d", "offen")]);
    expect(items.map((i) => (i.kind === "stop" ? [i.tone, i.tappable] : null))).toEqual([["done", false], ["current", true], ["unreachable", true], ["open", true], null]);
  });
});

describe("currentStopId", () => {
  it("unterwegs vor nicht erreicht vor offen", () => {
    expect(currentStopId([stop("a", "offen"), stop("b", "unterwegs")])).toBe("b");
    expect(currentStopId([stop("a", "offen"), stop("b", "nicht-erreicht")])).toBe("b");
    expect(currentStopId([stop("a", "nicht-erreicht"), stop("b", "unterwegs")])).toBe("b");
    expect(currentStopId([stop("a", "erledigt"), stop("b", "nicht-erreicht")])).toBe("b");
    expect(currentStopId([stop("a", "erledigt")])).toBeUndefined();
  });
});

describe("resolveFocus", () => {
  const items = carouselItems([stop("a", "erledigt"), stop("b", "offen"), stop("c", "offen")]);
  it("ohne Tippen der aktuelle Stopp, ohne Stopps das Tagesende", () => {
    expect(resolveFocus(items, null, "b")).toBe("b");
    expect(resolveFocus(items, null, undefined)).toBe(DAY_END_KEY);
  });
  it("angetippte Karte, aber nie eine erledigte oder verschwundene", () => {
    expect(resolveFocus(items, "c", "b")).toBe("c");
    expect(resolveFocus(items, DAY_END_KEY, "b")).toBe(DAY_END_KEY);
    expect(resolveFocus(items, "a", "b")).toBe("b");
    expect(resolveFocus(items, "weg", "b")).toBe("b");
  });
});

describe("needsSkipConfirm", () => {
  const stops = [stop("a", "erledigt"), stop("b", "offen"), stop("c", "offen")];
  it("fragt nur bei einem späteren Stopp als dem aktuellen", () => {
    expect(needsSkipConfirm(stops, "c")).toBe(true);
    expect(needsSkipConfirm(stops, "b")).toBe(false);
  });
  it("zurück zu einem früheren, ausgelassenen Kunden ist kein Überspringen", () => {
    expect(needsSkipConfirm([stop("a", "offen"), stop("b", "unterwegs")], "a")).toBe(false);
    expect(needsSkipConfirm([stop("a", "unterwegs"), stop("b", "offen")], "b")).toBe(true);
  });
});

describe("statusLabel", () => {
  it("nicht erreicht mit Uhrzeit, übersprungen, erledigt, offen ohne Schild", () => {
    const at = new Date(2026, 0, 5, 10, 42).toISOString();
    expect(statusLabel({ status: "nicht-erreicht", lastUnreachableAt: at })).toEqual({ text: "nicht erreicht 10:42", tone: "unreachable" });
    expect(statusLabel({ status: "nicht-erreicht" })?.text).toBe("nicht erreicht");
    expect(statusLabel({ status: "uebersprungen" })).toEqual({ text: "übersprungen", tone: "skipped" });
    expect(statusLabel({ status: "erledigt" })?.tone).toBe("done");
    expect(statusLabel({ status: "offen" })).toBeUndefined();
  });
});

describe("Kartentexte", () => {
  it("Ankunft solange offen, sonst Termin", () => {
    const eta = new Date(2026, 0, 5, 9, 5).toISOString();
    const from = new Date(2026, 0, 5, 14, 0).toISOString();
    expect(cardTime(stop("a", "offen", { etaAt: eta, windowFrom: from }))).toBe("ca. 09:05 Uhr");
    expect(cardTime(stop("a", "erledigt", { etaAt: eta, windowFrom: from }))).toBe("ab 14:00 Uhr");
    expect(cardTime(stop("a", "offen"))).toBeUndefined();
  });
  it("Etage und Info als ein Hinweis", () => {
    expect(cardHint({ floor: "3. OG", note: "Klingel defekt" })).toBe("Etage 3. OG · Info vom Büro");
    expect(cardHint({ note: "  " })).toBeUndefined();
  });
  it("Kartenbreite wächst auf dem Tablet nicht mit", () => {
    expect(cardWidth(375)).toBe(300);
    expect(cardWidth(1280)).toBe(360);
  });
});

import { describe, expect, it } from "vitest";
import { decideScreen } from "./decideScreen";
import type { AppStop } from "./toStops";

const stop = (id: string, status: AppStop["status"]): AppStop => ({
  id,
  label: id,
  address: id,
  position: { lat: 50, lng: 8 },
  status,
  arrivedAt: null,
});

describe("decideScreen", () => {
  it("ohne Stopps: leer", () => {
    expect(decideScreen("none", [], false).kind).toBe("empty");
  });
  it("offener Stopp: Karte mit Losfahren, der erste in der Reihenfolge", () => {
    const screen = decideScreen("ready", [stop("a", "offen"), stop("b", "offen")], false);
    expect(screen).toMatchObject({ kind: "next-stop", stop: { id: "a" } });
  });
  it("Stopp unterwegs: Navigation (auch nach App-Neustart), aktueller zuerst", () => {
    const screen = decideScreen("driving", [stop("a", "erledigt"), stop("b", "unterwegs"), stop("c", "offen")], false);
    expect(screen.kind).toBe("navigate-stop");
    if (screen.kind === "navigate-stop") expect(screen.remaining.map((s) => s.id)).toEqual(["b", "c"]);
  });
  it("nicht erreicht bleibt das Ziel, bis es weitergeht", () => {
    const screen = decideScreen("between-stops", [stop("a", "offen"), stop("b", "nicht-erreicht")], false);
    expect(screen).toMatchObject({ kind: "navigate-stop", stop: { id: "b" } });
  });
  it("übersprungene zählen nicht mehr", () => {
    expect(decideScreen("between-stops", [stop("a", "uebersprungen"), stop("b", "offen")], false)).toMatchObject({ kind: "next-stop", stop: { id: "b" } });
  });
  it("zwischen zwei Stopps: nächste Karte", () => {
    expect(decideScreen("between-stops", [stop("a", "erledigt"), stop("b", "offen")], false).kind).toBe("next-stop");
  });
  it("alles erledigt: Wahl, dann Heimweg oder Filiale", () => {
    const done = [stop("a", "erledigt")];
    expect(decideScreen("choose-day-end", done, false).kind).toBe("day-end-choice");
    expect(decideScreen("heading-home", done, false)).toEqual({ kind: "day-end-navigate", where: "home" });
    expect(decideScreen("heading-branch", done, false)).toEqual({ kind: "day-end-navigate", where: "branch" });
    expect(decideScreen("finished", done, false).kind).toBe("finished");
  });
  it("zuhause angekommen: fertig", () => {
    expect(decideScreen("heading-home", [stop("a", "erledigt")], true).kind).toBe("finished");
  });
  it("nach Feierabend ein neuer Stopp: wieder Losfahren", () => {
    expect(decideScreen("finished", [stop("a", "erledigt"), stop("b", "offen")], false).kind).toBe("next-stop");
  });
});

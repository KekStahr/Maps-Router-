import { describe, expect, it } from "vitest";
import { parseLines } from "./parseLines";
import { allIds, matches, toggle, toggleAll } from "./selection";
import { isUncertain } from "./uncertain";
import { dayName, mondayOf, workWeek } from "./week";
import { cascade, emptyWeek, moveStop, type DayResult } from "./weekPlan";

describe("parseLines", () => {
  it("eine Adresse pro Zeile, leere Zeilen fallen weg", () => {
    const { lines, dropped } = parseLines("Hauptstr. 1, Köln\n\n  Ring 5, Bonn  \n");
    expect(lines.map((l) => l.address)).toEqual(["Hauptstr. 1, Köln", "Ring 5, Bonn"]);
    expect(dropped).toBe(0);
  });

  it("liest Name; Adresse; Dauer; Termin", () => {
    const [a, b, c] = parseLines("Familie Schmitz; Ring 5, Bonn; 90; 10:00-12:00\nHerr Öztürk; Weg 2; ; 9.30\nX; Weg 3; 2; 25:00").lines;
    expect(a).toEqual({ text: "Familie Schmitz; Ring 5, Bonn; 90; 10:00-12:00", name: "Familie Schmitz", address: "Ring 5, Bonn", minutes: 90, from: "10:00", to: "12:00" });
    expect(b).toMatchObject({ name: "Herr Öztürk", from: "09:30", to: "09:30" });
    expect(b!.minutes).toBeUndefined();
    // Dauer außerhalb 5 bis 480 und ungültige Uhrzeit werden ignoriert.
    expect(c).toEqual({ text: "X; Weg 3; 2; 25:00", name: "X", address: "Weg 3" });
  });

  it("schneidet nach 60 Zeilen ab", () => {
    const { lines, dropped } = parseLines(Array.from({ length: 65 }, (_, i) => `Weg ${i}`).join("\n"));
    expect(lines).toHaveLength(60);
    expect(dropped).toBe(5);
  });
});

describe("isUncertain", () => {
  it("sicher bei passendem Vorschlag, auch mit Str. und Umlauten", () => {
    expect(isUncertain("Hauptstr. 12, Köln", "Hauptstraße 12, 50667 Köln")).toBe(false);
    expect(isUncertain("Kaiserstraße 40 Köln", "Kaiserstraße 40, 51145 Köln")).toBe(false);
  });
  it("unsicher ohne Treffer, bei fehlender Hausnummer oder anderem Ort", () => {
    expect(isUncertain("Ring 5", undefined)).toBe(true);
    expect(isUncertain("Kaiserstraße 40 Köln", "Kaiserstraße 4, Köln")).toBe(true);
    expect(isUncertain("Lindenallee Bergisch Gladbach", "Lindenweg, Berlin")).toBe(true);
  });
});

describe("week", () => {
  it("Montag bis Freitag, Wochenende zählt zur nächsten Woche", () => {
    expect(mondayOf("2026-12-23")).toBe("2026-12-21");
    expect(mondayOf("2026-12-26")).toBe("2026-12-28");
    expect(workWeek("2026-12-28")).toEqual(["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01"]);
    expect(dayName("2026-12-22")).toBe("Dienstag");
  });
});

const week = workWeek("2026-12-21");
/** Ein Techniker, der pro Tag `capacity` Kunden schafft. */
const fake = (capacity: number, calls: string[][] = []) => async (_day: string, ids: readonly string[]): Promise<DayResult> => {
  calls.push([...ids]);
  return {
    tours: [{ technicianId: "t1", stopIds: ids.slice(0, capacity) }],
    unassigned: ids.slice(capacity).map((stopId) => ({ stopId, reason: "shift" as const })),
  };
};

describe("cascade", () => {
  it("was nicht passt, rutscht auf den nächsten Tag und wird mit dessen Kunden verteilt", async () => {
    const calls: string[][] = [];
    const before = { days: { [week[1]!]: [{ technicianId: "t1", stopIds: ["old"] }] }, leftovers: [] };
    const { state, moved } = await cascade({ week, start: week[0]!, entered: ["a", "b", "c", "d"], state: before, isFixed: () => false, distribute: fake(2, calls) });
    expect(calls).toEqual([["a", "b", "c", "d"], ["old", "c", "d"], ["d"]]);
    expect(state.days[week[0]!]![0]!.stopIds).toEqual(["a", "b"]);
    expect(state.days[week[1]!]![0]!.stopIds).toEqual(["old", "c"]);
    expect(state.days[week[2]!]![0]!.stopIds).toEqual(["d"]);
    expect(moved).toEqual([
      { id: "c", from: week[0], to: week[1], reason: "shift" },
      { id: "d", from: week[0], to: week[2], reason: "shift" },
    ]);
  });

  it("feste Termine bleiben am Tag und sind rot", async () => {
    const { state, moved } = await cascade({ week, start: week[0]!, entered: ["a", "fix"], state: emptyWeek, isFixed: (id) => id === "fix", distribute: fake(1) });
    expect(state.leftovers).toEqual([{ id: "fix", day: week[0], reason: "shift" }]);
    expect(moved).toEqual([]);
    expect(state.days[week[1]!]).toBeUndefined();
  });

  it("nach Freitag bleibt der Rest in der roten Liste", async () => {
    const { state, moved } = await cascade({ week, start: week[3]!, entered: ["a", "b", "c"], state: emptyWeek, isFixed: () => false, distribute: fake(1) });
    expect(state.days[week[4]!]![0]!.stopIds).toEqual(["b"]);
    expect(state.leftovers).toEqual([{ id: "c", day: week[4], reason: "shift" }]);
    expect(moved.map((m) => [m.id, m.to])).toEqual([["b", week[4]]]);
  });
});

describe("moveStop", () => {
  it("setzt zwischen Technikern und Tagen um und nennt die betroffenen Touren", () => {
    const state = { days: { [week[0]!]: [{ technicianId: "t1", stopIds: ["a", "b"], workMinutes: 300 }, { technicianId: "t2", stopIds: ["c"] }] }, leftovers: [{ id: "x", day: week[0]!, reason: "window" as const }] };
    const one = moveStop(state, "a", { day: week[0]!, technicianId: "t2" });
    expect(one.state.days[week[0]!]).toEqual([{ technicianId: "t1", stopIds: ["b"] }, { technicianId: "t2", stopIds: ["c", "a"] }]);
    expect(one.affected).toEqual([{ day: week[0], technicianId: "t2" }, { day: week[0], technicianId: "t1" }]);
    const two = moveStop(one.state, "x", { day: week[2]!, technicianId: "t1" });
    expect(two.state.leftovers).toEqual([]);
    expect(two.state.days[week[2]!]).toEqual([{ technicianId: "t1", stopIds: ["x"] }]);
  });
});

describe("selection", () => {
  const techs = [{ id: "t1" }, { id: "t2" }];
  it("anfangs alle, einzelne abwählen, alle umschalten", () => {
    const all = allIds(techs);
    expect([...all]).toEqual(["t1", "t2"]);
    const one = toggle(all, "t1");
    expect([...one]).toEqual(["t2"]);
    expect([...toggleAll(one, techs)]).toEqual(["t1", "t2"]);
    expect([...toggleAll(all, techs)]).toEqual([]);
    expect(matches("Marco Berger", " berg")).toBe(true);
  });
});

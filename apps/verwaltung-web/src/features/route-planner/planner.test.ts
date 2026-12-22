import { describe, expect, it } from "vitest";
import type { FullStop } from "../../data/rows";
import { addToDraft, emptyDraft, removeFromDraft, setDraftOrder, updateDraftStop, type DraftStop } from "./draft";
import { arrayMove, mergeStops } from "./mergeStops";
import { pickStart } from "./pickStart";
import { railKinds } from "./stopRail";
import { stopTiming } from "./stopTiming";

const saved = (id: string, status: FullStop["status"] = "offen", extra: Partial<FullStop> = {}): FullStop => ({
  id,
  tour_id: "t",
  position: 0,
  label: id,
  address: `${id}-adresse`,
  lat: 50,
  lng: 7,
  status,
  note: null,
  phone: null,
  attempts: 0,
  last_unreachable_at: null,
  outcome_note: null,
  arrived_at: null,
  eta_at: null,
  planned_at: null,
  done_note: null,
  window_from: null,
  window_to: null,
  service_minutes: null,
  device: null,
  floor: null,
  ...extra,
});
const added = (id: string, extra: Partial<DraftStop> = {}): DraftStop => ({
  id,
  address: { label: `${id}-neu`, position: { lat: 51, lng: 8 } },
  ...extra,
});
const ids = (stops: { id: string }[]) => stops.map((s) => s.id);

describe("mergeStops", () => {
  it("hängt neue Stopps unten an und ergänzt, was der Techniker selbst hinzufügt", () => {
    const draft = addToDraft(emptyDraft, added("n1"));
    expect(ids(mergeStops([saved("a"), saved("b"), saved("fromPhone")], draft))).toEqual(["a", "b", "fromPhone", "n1"]);
  });

  it("verdoppelt keine Ids, die schon gespeichert sind", () => {
    const draft = addToDraft(emptyDraft, added("a"));
    expect(ids(mergeStops([saved("a")], draft))).toEqual(["a"]);
  });

  it("löscht nur vorgemerkte offene Stopps, nie erledigte oder laufende", () => {
    const draft = removeFromDraft(removeFromDraft(emptyDraft, "x"), "y");
    const merged = mergeStops([saved("d", "erledigt"), saved("x", "unterwegs"), saved("y"), saved("z")], draft);
    expect(ids(merged)).toEqual(["d", "x", "z"]);
  });

  it("Reihenfolge: Erledigte und Laufende bleiben vorn, Unbekannte kommen ans Ende", () => {
    const draft = setDraftOrder(emptyDraft, ["c", "a"]);
    const merged = mergeStops([saved("d", "erledigt"), saved("a"), saved("b"), saved("c")], draft);
    expect(ids(merged)).toEqual(["d", "c", "a", "b"]);
  });

  it("nimmt Kundendaten des Entwurfs mit", () => {
    const draft = addToDraft(emptyDraft, added("n", { label: "Müller", phone: "0221 1" }));
    const stop = mergeStops([], draft)[0];
    expect(stop).toMatchObject({ label: "Müller", address: "n-neu", phone: "0221 1", isNew: true });
    expect(mergeStops([], updateDraftStop(draft, "n", { note: "Klingel kaputt" }))[0]?.note).toBe("Klingel kaputt");
  });
});

describe("Termin, Gerät und Dauer", () => {
  it("kommen aus gespeicherten und neuen Stopps in die Liste", () => {
    const savedStop = saved("a", "offen", { device: "herd", service_minutes: 40, window_from: "2026-12-22T09:00:00Z", window_to: "2026-12-22T09:00:00Z" });
    expect(mergeStops([savedStop], emptyDraft)[0]).toMatchObject({ device: "herd", serviceMinutes: 40, windowFrom: "2026-12-22T09:00:00Z" });
    const draft = updateDraftStop(addToDraft(emptyDraft, added("n")), "n", { device: "trockner", serviceMinutes: 50 });
    expect(mergeStops([], draft)[0]).toMatchObject({ device: "trockner", serviceMinutes: 50, windowFrom: null });
  });

  it("entfernt Angaben, die später leer sind", () => {
    let draft = updateDraftStop(addToDraft(emptyDraft, added("n")), "n", { device: "herd" });
    draft = updateDraftStop(draft, "n", { device: undefined });
    expect(draft.added[0]).not.toHaveProperty("device");
  });
});

describe("Entwurf", () => {
  it("entfernt einen neuen Stopp ganz, auch aus der Reihenfolge", () => {
    let draft = addToDraft(emptyDraft, added("n"));
    draft = setDraftOrder(draft, ["a", "n"]);
    const next = removeFromDraft(draft, "n");
    expect(next.added).toEqual([]);
    expect(next.removedIds).toEqual([]);
    expect(next.order).toEqual(["a"]);
  });

  it("merkt einen gespeicherten Stopp nur einmal zum Löschen vor", () => {
    expect(removeFromDraft(removeFromDraft(emptyDraft, "a"), "a").removedIds).toEqual(["a"]);
  });
});

describe("arrayMove", () => {
  it("schiebt nach oben und unten und begrenzt das Ziel", () => {
    expect(arrayMove(["a", "b", "c"], 0, 2)).toEqual(["b", "c", "a"]);
    expect(arrayMove(["a", "b", "c"], 2, 0)).toEqual(["c", "a", "b"]);
    expect(arrayMove(["a", "b"], 0, 9)).toEqual(["b", "a"]);
    expect(arrayMove(["a", "b"], 5, 0)).toEqual(["a", "b"]);
  });
});

describe("pickStart", () => {
  const tourStart = { lat: 1, lng: 1 };
  const home = { lat: 2, lng: 2 };
  const branch = { lat: 4, lng: 4 };
  const noHome = { lat: null, lng: null };
  it("nimmt zuerst die aktuelle Position", () => {
    expect(pickStart({ live: { lat: 3, lng: 3 }, startFrom: "firma", home, branch, tourStart })).toEqual({ lat: 3, lng: 3 });
  });
  it("folgt dem Tagesstart: Zuhause oder Firma", () => {
    expect(pickStart({ startFrom: "zuhause", home, branch, tourStart })).toEqual(home);
    expect(pickStart({ startFrom: "firma", home, branch, tourStart })).toEqual(branch);
  });
  it("weicht auf den anderen Ort aus, wenn der gewählte fehlt", () => {
    expect(pickStart({ startFrom: "zuhause", home: noHome, branch, tourStart })).toEqual(branch);
    expect(pickStart({ startFrom: "firma", home, tourStart })).toEqual(home);
  });
  it("nimmt zuletzt den bisherigen Start", () => {
    expect(pickStart({ startFrom: "firma", home: noHome, tourStart })).toEqual(tourStart);
    expect(pickStart({ startFrom: "zuhause", home: noHome })).toBeUndefined();
  });
});

describe("railKinds", () => {
  it("gedämpft, aktuell, blass", () => {
    const status = (s: FullStop["status"]) => ({ status: s });
    expect(railKinds([status("erledigt"), status("unterwegs"), status("offen")])).toEqual(["done", "current", "upcoming"]);
    expect(railKinds([status("offen"), status("offen")])).toEqual(["current", "upcoming"]);
  });
});

describe("stopTiming", () => {
  const stop = (etaAt: string | null, plannedAt: string | null, status: FullStop["status"] = "offen") => ({
    status,
    etaAt,
    plannedAt,
  });
  it("zeigt die Ankunft, einen Hinweis erst ab 15 Minuten", () => {
    expect(stopTiming(stop("2026-12-21T13:35:00Z", "2026-12-21T13:25:00Z"))).toEqual({ eta: "ca. 14:35" });
    expect(stopTiming(stop("2026-12-21T13:50:00Z", "2026-12-21T13:25:00Z"))).toEqual({
      eta: "ca. 14:50",
      lateHint: "ca. 25 min später als geplant",
    });
  });
  it("nichts bei erledigt oder ohne Zeit", () => {
    expect(stopTiming(stop("2026-12-21T13:35:00Z", null, "erledigt"))).toEqual({});
    expect(stopTiming(stop(null, null))).toEqual({});
  });
});

describe("Etage und Info für den Techniker", () => {
  it("kommen aus gespeicherten und neuen Stopps; leer wird null", () => {
    expect(mergeStops([saved("a", "offen", { floor: "3. OG", note: "Pumpt nicht ab" })], emptyDraft)[0]).toMatchObject({ floor: "3. OG", note: "Pumpt nicht ab" });
    const draft = updateDraftStop(addToDraft(emptyDraft, added("n")), "n", { floor: " EG ", note: "Herd defekt" });
    expect(mergeStops([], draft)[0]).toMatchObject({ floor: "EG", note: "Herd defekt" });
    expect(mergeStops([], updateDraftStop(draft, "n", { floor: "  " }))[0]?.floor).toBeNull();
  });
});

import type { BranchRow } from "@maps/backend-client";
import { describe, expect, it } from "vitest";
import type { Technician } from "../../data/rows";
import { defaultEnd, defaultStart, endOfTour, placeOptions, resolvePlace } from "./endpoints";

const branch = (id: string, lat: number): BranchRow => ({ id, name: `Filiale ${id}`, address: id, lat, lng: 7, created_at: id, company_label: null, icon: "haus", logo: null, phone: null });
const branches = [branch("a", 50), branch("b", 51)];
const tech = (over: Partial<Technician> = {}): Technician =>
  ({ id: "t", display_name: "T", home_lat: 52, home_lng: 8, start_from: "zuhause", branch_id: null, end_from: "zuhause", end_branch_id: null, ...over }) as Technician;

describe("Standard aus dem Profil", () => {
  it("Start: Zuhause oder Filiale, ohne Adresse die Filiale", () => {
    expect(defaultStart(tech(), branches)).toBe("home");
    expect(defaultStart(tech({ start_from: "firma", branch_id: "b" }), branches)).toBe("branch:b");
    expect(defaultStart(tech({ home_lat: null, home_lng: null }), branches)).toBe("branch:a");
  });
  it("Ende: Zuhause, eigene Ende-Filiale, sonst Hauptadresse; ohne Zuhause-Adresse offen", () => {
    expect(defaultEnd(tech(), branches)).toBe("home");
    expect(defaultEnd(tech({ end_from: "firma", end_branch_id: "b" }), branches)).toBe("branch:b");
    expect(defaultEnd(tech({ end_from: "firma" }), branches)).toBe("branch:a");
    expect(defaultEnd(tech({ home_lat: null, home_lng: null }), branches)).toBe("open");
    expect(defaultEnd(tech({ end_from: "firma" }), [])).toBe("open");
  });
  it("Springer: Start in Filiale a, Ende in Filiale b", () => {
    const springer = tech({ start_from: "firma", branch_id: null, end_from: "firma", end_branch_id: "b" });
    expect([defaultStart(springer, branches), defaultEnd(springer, branches)]).toEqual(["branch:a", "branch:b"]);
  });
});

describe("resolvePlace und placeOptions", () => {
  it("löst Orte mit Namen auf", () => {
    expect(resolvePlace("home", tech(), branches)).toEqual({ position: { lat: 52, lng: 8 }, label: "Zuhause" });
    expect(resolvePlace("branch:b", tech(), branches)).toEqual({ position: { lat: 51, lng: 7 }, label: "Filiale b" });
    expect(resolvePlace("open", tech(), branches)).toBeUndefined();
    expect(resolvePlace("branch:weg", tech(), branches)).toBeUndefined();
    expect(resolvePlace("home", tech({ home_lat: null }), branches)).toBeUndefined();
  });
  it("bietet Offen nur am Ende an und Zuhause nur mit Adresse", () => {
    expect(placeOptions(tech(), branches, true).map((o) => o.value)).toEqual(["home", "branch:a", "branch:b", "open"]);
    expect(placeOptions(tech({ home_lat: null }), branches, false).map((o) => o.value)).toEqual(["branch:a", "branch:b"]);
  });
});

describe("endOfTour", () => {
  it("erkennt Zuhause, Filiale und offen", () => {
    expect(endOfTour({ end_lat: null, end_lng: null }, tech(), branches)).toBe("open");
    expect(endOfTour({ end_lat: 52, end_lng: 8 }, tech(), branches)).toBe("home");
    expect(endOfTour({ end_lat: 51, end_lng: 7 }, tech(), branches)).toBe("branch:b");
    expect(endOfTour({ end_lat: 40, end_lng: 1 }, tech(), branches)).toBe("open");
  });
});

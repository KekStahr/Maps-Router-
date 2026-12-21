import type { Maneuver } from "@maps/domain";
import { describe, expect, it } from "vitest";
import { INITIAL_ANNOUNCEMENT_STATE, type AnnouncementState } from "./announcementState";
import { pickAnnouncement } from "./pickAnnouncement";

const right: Maneuver = { kind: "rechts", shapeIndex: 5, instruction: "Rechts" };
const goal: Maneuver = { kind: "ziel", shapeIndex: 9, instruction: "Ziel" };
const at = (state: AnnouncementState, distanceM: number, speedMps?: number, maneuver = right, maneuverIndex = 1) =>
  pickAnnouncement(state, { maneuver, maneuverIndex, distanceM, speedMps });

describe("pickAnnouncement", () => {
  it("weit weg: keine Ansage", () => {
    expect(at(INITIAL_ANNOUNCEMENT_STATE, 5000, 14).announcement).toBeNull();
  });

  it("Vorbereitung bei ~115 s und > 1 km, nur einmal", () => {
    const first = at(INITIAL_ANNOUNCEMENT_STATE, 1500, 14);
    expect(first.announcement).toEqual({ trigger: "prepare", text: "In 1,5 Kilometern rechts abbiegen" });
    expect(at(first.state, 1490, 14).announcement).toBeNull();
  });

  it("keine Vorbereitung, wenn das Manöver unter 1 km entfernt ist", () => {
    expect(at(INITIAL_ANNOUNCEMENT_STATE, 900, 10).announcement).toBeNull();
  });

  it("'In X Metern' bei ~22 s (300 m bei 14 m/s)", () => {
    const r = at(INITIAL_ANNOUNCEMENT_STATE, 300, 14);
    expect(r.announcement).toEqual({ trigger: "distance", text: "In 300 Metern rechts abbiegen" });
    expect(at(r.state, 280, 14).announcement).toBeNull();
  });

  it("'Jetzt' bei höchstens 80 m, danach still", () => {
    const r = at(INITIAL_ANNOUNCEMENT_STATE, 70, 5);
    expect(r.announcement).toEqual({ trigger: "now", text: "Jetzt rechts abbiegen" });
    expect(at(r.state, 40, 5).announcement).toBeNull();
  });

  it("'Jetzt' auch bei hohem Tempo über 80 m (≤ 6 s)", () => {
    expect(at(INITIAL_ANNOUNCEMENT_STATE, 150, 30).announcement?.trigger).toBe("now");
  });

  it("volle Folge prepare → distance → now", () => {
    let s = INITIAL_ANNOUNCEMENT_STATE;
    const spoken: string[] = [];
    for (const d of [1600, 1400, 1000, 600, 300, 200, 100, 60, 20]) {
      const r = at(s, d, 14);
      s = r.state;
      if (r.announcement) spoken.push(r.announcement.trigger);
    }
    expect(spoken).toEqual(["prepare", "distance", "now"]);
  });

  it("überspringt frühere Stufen, wenn man gleich nah einsteigt (nie 'In' nach 'Jetzt')", () => {
    const r = at(INITIAL_ANNOUNCEMENT_STATE, 50, 8);
    expect(r.announcement?.trigger).toBe("now");
    expect(at(r.state, 60, 8).announcement).toBeNull();
  });

  it("neues Manöver setzt die Stufen zurück", () => {
    const first = at(INITIAL_ANNOUNCEMENT_STATE, 50, 8);
    const second = at(first.state, 50, 8, right, 2);
    expect(second.announcement?.trigger).toBe("now");
  });

  it("Stand (Tempo 0): nur Distanz-Schwelle, keine Zeit-Schwellen", () => {
    expect(at(INITIAL_ANNOUNCEMENT_STATE, 200, 0).announcement).toBeNull();
    expect(at(INITIAL_ANNOUNCEMENT_STATE, 60, 0).announcement?.trigger).toBe("now");
  });

  it("unbekanntes Tempo nutzt Ersatzwert (10 m/s → 22 s = 220 m)", () => {
    expect(at(INITIAL_ANNOUNCEMENT_STATE, 200).announcement?.trigger).toBe("distance");
  });

  it("Ziel: eigener Text", () => {
    expect(at(INITIAL_ANNOUNCEMENT_STATE, 40, 5, goal, 2).announcement?.text).toBe("Sie haben Ihr Ziel erreicht");
  });
});

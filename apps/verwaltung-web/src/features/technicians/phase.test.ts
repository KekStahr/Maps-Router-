import { describe, expect, it } from "vitest";
import type { FullStop, FullTour } from "../../data/rows";
import { isRecent } from "./liveFreshness";
import { expectsNoPosition, phaseText, progressText } from "./phase";

const stop = (status: FullStop["status"], extra: Partial<FullStop> = {}, label = "Kunde"): FullStop => ({
  id: label + status,
  tour_id: "t",
  position: 0,
  label,
  address: label,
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
const tour = (stops: FullStop[], day_end: FullTour["day_end"] = null): FullTour => ({
  id: "t",
  technician_id: "x",
  date: "2026-12-21",
  start_lat: 50,
  start_lng: 7,
  end_lat: null,
  end_lng: null,
  end_label: null,
  planning: "auto",
  stops,
  day_end,
});

describe("phaseText", () => {
  it("deutsche Texte je Phase", () => {
    expect(phaseText(undefined)).toBe("Keine Tour");
    expect(phaseText(tour([stop("offen")]))).toBe("Bereit");
    expect(phaseText(tour([stop("erledigt"), stop("offen")]))).toBe("Zwischen zwei Kunden");
    expect(phaseText(tour([stop("unterwegs", {}, "Müller")]))).toBe("Fährt zu Müller");
    expect(phaseText(tour([stop("unterwegs", { arrived_at: "2026-12-21T10:00:00Z" }, "Müller")]))).toBe("Bei Müller");
    expect(phaseText(tour([stop("erledigt")]))).toBe("Letzter Kunde fertig");
    const branch = { choice: "filiale", chosen_at: "x", arrived_at: null, branch: { name: "Köln" } } as const;
    expect(phaseText(tour([stop("erledigt")], branch))).toBe("Fährt zur Filiale");
    expect(phaseText(tour([stop("erledigt")], { ...branch, arrived_at: "y" }))).toBe("Feierabend");
    expect(phaseText(tour([stop("erledigt")], { ...branch, choice: "nach-hause" }))).toBe("Feierabend");
  });

  it("Fortschritt", () => {
    expect(progressText(tour([stop("erledigt"), stop("offen", {}, "b"), stop("offen", {}, "c")]))).toBe("1 von 3 erledigt");
    expect(progressText(undefined)).toBeUndefined();
  });

  it("keine Position ist bei Feierabend normal, unterwegs nicht", () => {
    const home = { choice: "nach-hause", chosen_at: "x", arrived_at: null, branch: null } as const;
    expect(expectsNoPosition(tour([stop("erledigt")], home))).toBe(true);
    expect(expectsNoPosition(tour([stop("unterwegs")]))).toBe(false);
  });
});

describe("isRecent", () => {
  const now = Date.parse("2026-12-21T10:00:00Z");
  it("aktuell bis 2 Minuten", () => {
    expect(isRecent("2026-12-21T09:58:30Z", now)).toBe(true);
    expect(isRecent("2026-12-21T09:57:00Z", now)).toBe(false);
    expect(isRecent(undefined, now)).toBe(false);
    expect(isRecent("kaputt", now)).toBe(false);
  });
});

import { describe, expect, it } from "vitest";
import { dayEndText } from "./dayEndText";

describe("dayEndText", () => {
  it("Nach Hause mit Uhrzeit", () => {
    expect(dayEndText({ choice: "nach-hause", chosen_at: "2026-12-21T15:42:00Z", arrived_at: null, branch: null })).toBe(
      "Nach Hause, gewählt um 16:42 Uhr",
    );
  });

  it("Filiale mit Name und Ankunft", () => {
    expect(
      dayEndText({ choice: "filiale", chosen_at: "2026-12-21T15:42:00Z", branch: { name: "Köln" }, arrived_at: "2026-12-21T16:05:00Z" }),
    ).toBe("Filiale Köln, gewählt um 16:42 Uhr, angekommen 17:05 Uhr");
  });
});

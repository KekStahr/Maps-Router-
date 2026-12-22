import { describe, expect, it } from "vitest";
import { activityText, isPopupKind, isUnreachable, unreachableText } from "./activityText";
import { alertStopId } from "./alertStop";

describe("activityText", () => {
  it("formuliert jede Art", () => {
    const text = (kind: string) => activityText({ kind, detail: "X" }, "Jan");
    expect(text("tour-start")).toBe("Jan startet und fährt zu X");
    expect(text("faehrt-zu-kunde")).toBe("Jan fährt zu X");
    expect(text("angekommen-kunde")).toBe("Jan ist bei X angekommen");
    expect(text("nach-hause")).toBe("Jan fährt nach X nach Hause. Position ist aus.");
    expect(text("zur-filiale")).toBe("Jan fährt zurück zur Filiale X");
    expect(text("angekommen-filiale")).toBe("Jan ist an der Filiale X angekommen. Position ist aus.");
    expect(text("kunde-nicht-erreicht")).toBe("Jan hat X nicht erreicht");
    expect(text("stopp-spaeter")).toBe("Jan versucht es bei X später noch einmal");
    expect(text("stopp-uebersprungen")).toBe("Jan hat X übersprungen");
    expect(text("neu-erfunden")).toBeUndefined();
  });

  it("nur vier Arten sind auch Hinweise", () => {
    const popups = ["tour-start", "faehrt-zu-kunde", "angekommen-kunde", "nach-hause", "zur-filiale", "angekommen-filiale"].filter(
      isPopupKind,
    );
    expect(popups).toEqual(["tour-start", "nach-hause", "zur-filiale", "angekommen-filiale"]);
  });
});

describe("unreachableText", () => {
  it("nennt Techniker, Kunde und Uhrzeit in Berliner Zeit", () => {
    expect(unreachableText({ detail: "Familie Schmitz", created_at: "2026-12-22T09:42:00Z" }, "Marco Berger")).toBe(
      "Marco Berger hat Familie Schmitz um 10:42 nicht erreicht",
    );
    expect(isUnreachable("kunde-nicht-erreicht")).toBe(true);
    expect(isUnreachable("stopp-spaeter")).toBe(false);
  });
});

describe("alertStopId", () => {
  it("findet den nicht erreichten Stopp des Technikers", () => {
    const tours = [
      { technician_id: "t2", stops: [{ id: "x", label: "Familie Schmitz", status: "nicht-erreicht" }] },
      { technician_id: "t1", stops: [{ id: "a", label: "Familie Schmitz", status: "erledigt" }, { id: "b", label: "Familie Schmitz", status: "nicht-erreicht" }] },
    ];
    expect(alertStopId(tours, { technician_id: "t1", detail: "Familie Schmitz" })).toBe("b");
    expect(alertStopId(tours, { technician_id: "t1", detail: "Unbekannt" })).toBeUndefined();
  });
});

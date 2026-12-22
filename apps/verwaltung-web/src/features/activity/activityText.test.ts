import { describe, expect, it } from "vitest";
import { activityText, isPopupKind } from "./activityText";

describe("activityText", () => {
  it("formuliert jede Art", () => {
    const text = (kind: string) => activityText({ kind, detail: "X" }, "Jan");
    expect(text("tour-start")).toBe("Jan startet und fährt zu X");
    expect(text("faehrt-zu-kunde")).toBe("Jan fährt zu X");
    expect(text("angekommen-kunde")).toBe("Jan ist bei X angekommen");
    expect(text("nach-hause")).toBe("Jan fährt nach X nach Hause. Position ist aus.");
    expect(text("zur-filiale")).toBe("Jan fährt zurück zur Filiale X");
    expect(text("angekommen-filiale")).toBe("Jan ist an der Filiale X angekommen. Position ist aus.");
    expect(text("neu-erfunden")).toBeUndefined();
  });

  it("nur vier Arten sind auch Hinweise", () => {
    const popups = ["tour-start", "faehrt-zu-kunde", "angekommen-kunde", "nach-hause", "zur-filiale", "angekommen-filiale"].filter(
      isPopupKind,
    );
    expect(popups).toEqual(["tour-start", "nach-hause", "zur-filiale", "angekommen-filiale"]);
  });
});

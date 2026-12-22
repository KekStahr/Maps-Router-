import { describe, expect, it } from "vitest";
import { centralPhone, menuState, unreachableChoices, unreachableErrorText } from "./stopMenu";

describe("menuState", () => {
  it("Kunde und Zentrale mit Nummer: tel:-Adressen zum Vorwählen", () => {
    expect(menuState("+49 221 123-45", "0221 999")).toEqual({ customer: "tel:+4922112345", central: "tel:0221999" });
  });
  it("ohne Nummer grau", () => {
    expect(menuState(undefined, null)).toEqual({ customer: undefined, central: undefined });
    expect(menuState("—", null).customer).toBeUndefined();
  });
});

describe("centralPhone", () => {
  it("Filiale vor Büro vor alter Firmennummer, leere zählen nicht", () => {
    expect(centralPhone("0228 1", "0221 2", "0221 3")).toBe("0228 1");
    expect(centralPhone(" ", "0221 2")).toBe("0221 2");
    expect(centralPhone(null, null, "0221 3")).toBe("0221 3");
    expect(centralPhone(null, null, null)).toBeNull();
  });
});

describe("unreachableChoices", () => {
  it("nur, was das Büro freigegeben hat", () => {
    expect(unreachableChoices({ mayRetry: true, maySkip: true })).toEqual(["spaeter", "ueberspringen"]);
    expect(unreachableChoices({ mayRetry: false, maySkip: true })).toEqual(["ueberspringen"]);
    expect(unreachableChoices({ mayRetry: false, maySkip: false })).toEqual([]);
  });
});

describe("unreachableErrorText", () => {
  it("verboten vom Büro in klarem Deutsch", () => {
    expect(unreachableErrorText({ code: "42501" })).toBe("Das hat die Verwaltung nicht freigegeben.");
    expect(unreachableErrorText(new Error("x"))).toBe("Das hat nicht geklappt. Bitte nochmal versuchen.");
  });
});

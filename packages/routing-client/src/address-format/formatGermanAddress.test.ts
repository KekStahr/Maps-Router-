import { describe, expect, it } from "vitest";
import { formatGermanAddress } from "./formatGermanAddress";

describe("formatGermanAddress", () => {
  it("Haus: Straße Nr, PLZ Ort", () => {
    expect(
      formatGermanAddress({ street: "Marktstraße", housenumber: "12", postcode: "30159", city: "Hannover" }),
    ).toBe("Marktstraße 12, 30159 Hannover");
  });

  it("Firma: Name vorn", () => {
    expect(
      formatGermanAddress({ name: "Elektro Müller", street: "Hauptstraße", housenumber: "3", postcode: "30161", city: "Hannover" }),
    ).toBe("Elektro Müller, Hauptstraße 3, 30161 Hannover");
  });

  it("Straße ohne Hausnummer, Name nicht doppelt", () => {
    expect(formatGermanAddress({ name: "Hauptstraße", street: "Hauptstraße", postcode: "30161", city: "Hannover" })).toBe(
      "Hauptstraße, 30161 Hannover",
    );
  });

  it("nur Ort: Name allein, Ortsteil als Ersatz", () => {
    expect(formatGermanAddress({ name: "Linden", district: "Linden-Mitte" })).toBe("Linden, Linden-Mitte");
  });

  it("Orts-Treffer: Ortsname nicht doppelt", () => {
    expect(formatGermanAddress({ name: "Köln", city: "Köln", postcode: "50667" })).toBe("50667 Köln");
  });
});

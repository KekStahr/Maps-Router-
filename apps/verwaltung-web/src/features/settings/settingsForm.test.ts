import { describe, expect, it } from "vitest";
import { branchFields, phoneValue } from "./settingsForm";

describe("phoneValue", () => {
  it("leer wird null, gültig bleibt, Unsinn ist ungültig", () => {
    expect(phoneValue("  ")).toBeNull();
    expect(phoneValue(" 0221 / 123 45-6 ")).toBe("0221 / 123 45-6");
    expect(phoneValue("+49 (221) 1234")).toBe("+49 (221) 1234");
    expect(phoneValue("abc")).toBeUndefined();
    expect(phoneValue("12")).toBeUndefined();
  });
});

describe("branchFields", () => {
  const base = { name: " Filiale Bonn ", companyLabel: " ", icon: "werkstatt" as const, logo: null, phone: "0228 1", address: undefined };
  it("trimmt, leere Gesellschaft wird null, ohne neue Adresse keine Adressspalten", () => {
    expect(branchFields(base)).toEqual({ name: "Filiale Bonn", company_label: null, icon: "werkstatt", logo: null, phone: "0228 1" });
  });
  it("neue Adresse setzt Text und Koordinaten", () => {
    const address = { label: "Markt 1, Bonn", position: { lat: 50.7, lng: 7.1 } };
    expect(branchFields({ ...base, address })).toMatchObject({ address: "Markt 1, Bonn", lat: 50.7, lng: 7.1 });
  });
});

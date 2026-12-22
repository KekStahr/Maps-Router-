import { describe, expect, it } from "vitest";
import { homeUpdate, parseStartFrom } from "./settingsLogic";

describe("parseStartFrom", () => {
  it("kennt firma, alles andere ist zuhause", () => {
    expect(parseStartFrom("firma")).toBe("firma");
    expect(parseStartFrom("zuhause")).toBe("zuhause");
    expect(parseStartFrom(null)).toBe("zuhause");
    expect(parseStartFrom(undefined)).toBe("zuhause");
    expect(parseStartFrom("x")).toBe("zuhause");
  });
});

describe("homeUpdate", () => {
  it("setzt genau Adresse und Koordinaten", () => {
    expect(homeUpdate({ label: "Marktstraße 12, 51145 Köln", position: { lat: 50.9, lng: 7.1 } })).toEqual({
      home_address: "Marktstraße 12, 51145 Köln",
      home_lat: 50.9,
      home_lng: 7.1,
    });
  });
});

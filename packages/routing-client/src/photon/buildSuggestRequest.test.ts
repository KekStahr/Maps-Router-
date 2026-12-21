import { describe, expect, it } from "vitest";
import { buildSuggestRequest } from "./buildSuggestRequest";

describe("buildSuggestRequest", () => {
  it("setzt q, lang=de und limit=5", () => {
    expect(buildSuggestRequest("Markt 1")).toBe("/api?q=Markt+1&lang=de&limit=5");
  });

  it("hängt lat/lon als Bias an", () => {
    expect(buildSuggestRequest("x", { lat: 52.37, lng: 9.73 })).toBe(
      "/api?q=x&lang=de&limit=5&lat=52.37&lon=9.73",
    );
  });
});

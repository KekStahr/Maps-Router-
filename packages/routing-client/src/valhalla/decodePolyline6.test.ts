import { describe, expect, it } from "vitest";
import { decodePolyline6 } from "./decodePolyline6";

describe("decodePolyline6", () => {
  it("liefert die ursprünglichen Punkte mit 6 Nachkommastellen", () => {
    const points = decodePolyline6("wtw{bBg__qQg^o}@od@ovAwcAf^");
    expect(points).toEqual([
      { lat: 52.3759, lng: 9.7321 },
      { lat: 52.3764, lng: 9.7331 },
      { lat: 52.377, lng: 9.7345 },
      { lat: 52.3781, lng: 9.734 },
    ]);
  });

  it("gibt bei leerem Text eine leere Liste zurück", () => {
    expect(decodePolyline6("")).toEqual([]);
  });
});

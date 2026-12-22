import { describe, expect, it } from "vitest";
import { formatMaxspeed, parseCameras } from "./parseCameras";

const feature = (properties: object, coordinates: unknown = [7.1, 51.2]) => ({
  type: "Feature",
  geometry: { type: "Point", coordinates },
  properties,
});

describe("parseCameras", () => {
  it("liest Punkt, Tempo und Richtung (Länge zuerst im GeoJSON)", () => {
    const [c] = parseCameras({ features: [feature({ id: 5, maxspeed: "50", direction: "90" })] });
    expect(c).toEqual({ id: "5", kind: "fest", position: { lat: 51.2, lng: 7.1 }, maxspeed: "50", directionDeg: 90 });
  });
  it("nimmt die Art aus der Datei, sonst Standblitzer", () => {
    const kinds = parseCameras({ features: [feature({ id: 1 }), feature({ id: 2, kind: "mobil" }), feature({ id: 3, type: "mobile" })] }).map((c) => c.kind);
    expect(kinds).toEqual(["fest", "mobil", "mobil"]);
  });
  it("macht fehlende oder unbrauchbare Angaben zu null", () => {
    const [c] = parseCameras({ features: [feature({ id: 1, maxspeed: null, direction: "forward" })] });
    expect(c?.maxspeed).toBeNull();
    expect(c?.directionDeg).toBeNull();
  });
  it("überspringt kaputte Einträge und Müll", () => {
    expect(parseCameras({ features: [feature({ id: 1 }, []), feature({}), null] })).toEqual([]);
    expect(parseCameras(null)).toEqual([]);
    expect(parseCameras({})).toEqual([]);
  });
});

describe("formatMaxspeed", () => {
  it("hängt km/h an reine Zahlen", () => {
    expect(formatMaxspeed("50")).toBe("50 km/h");
    expect(formatMaxspeed("30 mph")).toBe("30 mph");
    expect(formatMaxspeed(null)).toBeNull();
  });
});

import { describe, expect, it } from "vitest";
import { buildingLayerIds, pickBuilding } from "./targetBuilding";

const square = (id: string, lng: number, lat: number, size = 0.0002): GeoJSON.Feature => ({
  type: "Feature",
  id,
  properties: {},
  geometry: {
    type: "Polygon",
    coordinates: [[[lng, lat], [lng + size, lat], [lng + size, lat + size], [lng, lat + size], [lng, lat]]],
  },
});

describe("pickBuilding", () => {
  const target = { lat: 51.0001, lng: 7.0001 };
  it("nimmt das Polygon, das den Punkt enthält", () => {
    expect(pickBuilding([square("far", 7.01, 51.01), square("hit", 7, 51)], target)?.id).toBe("hit");
  });
  it("nimmt sonst das nächste in der Nähe", () => {
    expect(pickBuilding([square("near", 7.0003, 51)], target)?.id).toBe("near");
  });
  it("gibt null, wenn nichts in der Nähe ist oder nichts da ist", () => {
    expect(pickBuilding([square("far", 7.01, 51.01)], target)).toBeNull();
    expect(pickBuilding([], target)).toBeNull();
  });
  it("kennt Löcher (Innenhof) und MultiPolygon", () => {
    const withHole: GeoJSON.Feature = {
      type: "Feature",
      id: "hof",
      properties: {},
      geometry: {
        type: "Polygon",
        coordinates: [
          [[7, 51], [7.001, 51], [7.001, 51.001], [7, 51.001], [7, 51]],
          [[7.0004, 51.0004], [7.0006, 51.0004], [7.0006, 51.0006], [7.0004, 51.0006], [7.0004, 51.0004]],
        ],
      },
    };
    expect(pickBuilding([withHole], { lat: 51.0005, lng: 7.0005 }, 0)).toBeNull();
    expect(pickBuilding([withHole], { lat: 51.0001, lng: 7.0001 }, 0)?.id).toBe("hof");
    const multi: GeoJSON.Feature = { type: "Feature", id: "m", properties: {}, geometry: { type: "MultiPolygon", coordinates: [(square("x", 7, 51).geometry as GeoJSON.Polygon).coordinates] } };
    expect(pickBuilding([multi], target)?.id).toBe("m");
  });
});

it("findet die Gebäude-Ebenen im Stil", () => {
  expect(buildingLayerIds({ layers: [{ id: "road", "source-layer": "transportation" }, { id: "building", "source-layer": "building" }, { id: "building-3d", "source-layer": "building" }] })).toEqual(["building", "building-3d"]);
  expect(buildingLayerIds(undefined)).toEqual([]);
});

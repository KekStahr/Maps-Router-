import { describe, expect, it } from "vitest";
import fixture from "./fixtures/routematrix.json";
import { mapGeoapifyMatrixResponse } from "./mapGeoapifyMatrixResponse";

describe("mapGeoapifyMatrixResponse (Fixture routematrix.json)", () => {
  const matrix = mapGeoapifyMatrixResponse(fixture, 3, 3);

  it("liefert Zeiten [von][nach]", () => {
    expect(matrix.durationsS).toEqual([[0, 62, 102], [65, 0, 40], [108, 43, 0]]);
  });

  it("liefert Strecken [von][nach]", () => {
    expect(matrix.distancesM[2]).toEqual([570, 210, 0]);
  });
});

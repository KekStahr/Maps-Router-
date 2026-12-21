import { describe, expect, it } from "vitest";
import { fakeFetchReturning } from "../http/fakeFetchReturning";
import { createGeoapifyMatrixProvider } from "./createGeoapifyMatrixProvider";
import fixture from "./fixtures/routematrix.json";

const points = [{ lat: 52.3759, lng: 9.7321 }, { lat: 52.3781, lng: 9.734 }, { lat: 52.3802, lng: 9.736 }];

describe("createGeoapifyMatrixProvider", () => {
  it("schickt POST /v1/routematrix mit [lon, lat] und liefert die Matrizen", async () => {
    const fake = fakeFetchReturning(fixture);
    const result = await createGeoapifyMatrixProvider({ apiKey: "K", fetch: fake.fetch }).matrix(points);
    expect(fake.calls[0]?.url).toBe("https://api.geoapify.com/v1/routematrix?apiKey=K");
    expect(fake.calls[0]?.init?.method).toBe("POST");
    const body = JSON.parse(String(fake.calls[0]?.init?.body));
    expect(body.mode).toBe("drive");
    expect(body.sources[0].location).toEqual([9.7321, 52.3759]);
    expect(result.durationsS[0]).toEqual([0, 62, 102]);
  });

  it("ohne Punkte: leer, keine Anfrage", async () => {
    const fake = fakeFetchReturning(fixture);
    expect(await createGeoapifyMatrixProvider({ apiKey: "K", fetch: fake.fetch }).matrix([])).toEqual({ durationsS: [], distancesM: [] });
    expect(fake.calls).toHaveLength(0);
  });
});

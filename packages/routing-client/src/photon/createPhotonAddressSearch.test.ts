import { describe, expect, it } from "vitest";
import { fakeFetchReturning } from "../http/fakeFetchReturning";
import fixture from "./fixtures/search.json";
import { createPhotonAddressSearch } from "./createPhotonAddressSearch";

describe("createPhotonAddressSearch", () => {
  it("ruft GET /api auf und liefert Vorschläge", async () => {
    const fake = fakeFetchReturning(fixture);
    const result = await createPhotonAddressSearch({ baseUrl: "https://photon.test", fetch: fake.fetch }).suggest("Marktstr", {
      lat: 52.37,
      lng: 9.73,
    });
    expect(fake.calls[0]?.url).toBe("https://photon.test/api?q=Marktstr&lang=de&limit=5&lat=52.37&lon=9.73");
    expect(result).toHaveLength(3);
  });

  it("fragt bei leerem Text gar nicht erst", async () => {
    const fake = fakeFetchReturning(fixture);
    expect(await createPhotonAddressSearch({ baseUrl: "https://photon.test", fetch: fake.fetch }).suggest("  ")).toEqual([]);
    expect(fake.calls).toHaveLength(0);
  });
});

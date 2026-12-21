import { describe, expect, it } from "vitest";
import { fakeFetchReturning } from "../http/fakeFetchReturning";
import { createGeoapifyAddressSearch } from "./createGeoapifyAddressSearch";
import fixture from "./fixtures/autocomplete.json";

describe("createGeoapifyAddressSearch", () => {
  it("ruft den Autocomplete-Endpunkt auf und liefert Vorschläge", async () => {
    const fake = fakeFetchReturning(fixture);
    const search = createGeoapifyAddressSearch({ apiKey: "KEY", fetch: fake.fetch });
    const result = await search.suggest("Fried", { lat: 50.88, lng: 7.06 });
    expect(fake.calls[0]?.url.startsWith("https://api.geoapify.com/v1/geocode/autocomplete?")).toBe(true);
    expect(fake.calls[0]?.url).toContain("bias=proximity%3A7.06%2C50.88");
    expect(result).toHaveLength(3);
  });

  it("fragt bei leerem Text nicht", async () => {
    const fake = fakeFetchReturning(fixture);
    expect(await createGeoapifyAddressSearch({ apiKey: "K", fetch: fake.fetch }).suggest(" ")).toEqual([]);
    expect(fake.calls).toHaveLength(0);
  });

  it("nimmt eine eigene baseUrl", async () => {
    const fake = fakeFetchReturning(fixture);
    await createGeoapifyAddressSearch({ apiKey: "K", baseUrl: "https://proxy.test", fetch: fake.fetch }).suggest("a");
    expect(fake.calls[0]?.url.startsWith("https://proxy.test/v1/")).toBe(true);
  });
});

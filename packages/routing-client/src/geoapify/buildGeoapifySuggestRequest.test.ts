import { describe, expect, it } from "vitest";
import { buildGeoapifySuggestRequest } from "./buildGeoapifySuggestRequest";

describe("buildGeoapifySuggestRequest", () => {
  it("setzt text, lang=de, Deutschland-Filter, limit, format=json und apiKey", () => {
    const url = new URL("https://x" + buildGeoapifySuggestRequest("Markt 1", "KEY"));
    expect(url.pathname).toBe("/v1/geocode/autocomplete");
    expect(Object.fromEntries(url.searchParams)).toEqual({
      text: "Markt 1",
      lang: "de",
      filter: "countrycode:de",
      limit: "5",
      format: "json",
      apiKey: "KEY",
    });
  });

  it("schreibt den Bias als proximity:lon,lat", () => {
    const url = new URL("https://x" + buildGeoapifySuggestRequest("x", "K", { lat: 50.88, lng: 7.06 }));
    expect(url.searchParams.get("bias")).toBe("proximity:7.06,50.88");
  });
});

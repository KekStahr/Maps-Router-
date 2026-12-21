import { describe, expect, it } from "vitest";
import { fakeFetchReturning } from "./fakeFetchReturning";
import { fetchJson } from "./fetchJson";
import { RoutingHttpError } from "./routingHttpError";

describe("fetchJson", () => {
  it("macht GET ohne Body und hängt den Pfad an die baseUrl", async () => {
    const fake = fakeFetchReturning({ ok: 1 });
    const result = await fetchJson({ options: { baseUrl: "https://x.de/", fetch: fake.fetch }, path: "/api?q=a" });
    expect(result).toEqual({ ok: 1 });
    expect(fake.calls[0]?.url).toBe("https://x.de/api?q=a");
    expect(fake.calls[0]?.init?.method).toBe("GET");
  });

  it("macht POST mit JSON-Body", async () => {
    const fake = fakeFetchReturning({});
    await fetchJson({ options: { baseUrl: "https://x.de", fetch: fake.fetch }, path: "/route", jsonBody: { a: 1 } });
    expect(fake.calls[0]?.init?.method).toBe("POST");
    expect(fake.calls[0]?.init?.body).toBe('{"a":1}');
  });

  it("wirft RoutingHttpError bei Fehlerstatus", async () => {
    const fake = fakeFetchReturning({ error: "kaputt" }, 400);
    await expect(
      fetchJson({ options: { baseUrl: "https://x.de", fetch: fake.fetch }, path: "/" }),
    ).rejects.toBeInstanceOf(RoutingHttpError);
  });
});

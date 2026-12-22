import { expect, test, vi } from "vitest";
import { createGatewayClient } from "./createGatewayClient";

const a = { lat: 50, lng: 7 };
const setup = (response: () => Promise<Response>, token: string | undefined = "t") => {
  const fetchMock = vi.fn((_url: string, _init: RequestInit) => response());
  const client = createGatewayClient({
    baseUrl: "https://gw.example/",
    getAccessToken: async () => token,
    fetch: fetchMock as unknown as typeof fetch,
  });
  return { client, fetchMock };
};

test("schickt Token und nur lat/lng", async () => {
  const { client, fetchMock } = setup(async () => Response.json({ order: ["x"] }));
  const fix = { ...a, timestamp: 1 };
  expect(await client.optimize({ start: fix, stops: [{ id: "x", position: a }] })).toEqual(["x"]);
  const [url, init] = fetchMock.mock.calls[0]!;
  expect(url).toBe("https://gw.example/optimize");
  expect(init.headers).toMatchObject({ Authorization: "Bearer t" });
  expect(JSON.parse(init.body as string)).toEqual({ start: a, stops: [{ id: "x", position: a }] });
});

test("codiert den Suchtext", async () => {
  const { client, fetchMock } = setup(async () => Response.json([]));
  await client.suggestAddresses("Köln & Co", a);
  expect(fetchMock.mock.calls[0]![0]).toBe("https://gw.example/addresses?q=K%C3%B6ln%20%26%20Co&lat=50&lng=7");
});

test("reicht die deutsche Meldung des Gateways weiter", async () => {
  const { client } = setup(async () => Response.json({ error: "Keine Route" }, { status: 422 }));
  await expect(client.route(a, [a])).rejects.toMatchObject({ status: 422, message: "Keine Route" });
});

test("meldet fehlende Verbindung und fehlende Anmeldung verständlich", async () => {
  const offline = setup(async () => Promise.reject(new TypeError("Failed to fetch")));
  await expect(offline.client.route(a, [a])).rejects.toMatchObject({ status: 0 });
  const client = createGatewayClient({ baseUrl: "https://gw.example", getAccessToken: async () => undefined });
  await expect(client.route(a, [a])).rejects.toMatchObject({ status: 401 });
});

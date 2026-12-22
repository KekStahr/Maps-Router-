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

test("plan schickt den Endpunkt nur mit lat/lng und liefert endArrival", async () => {
  const { client, fetchMock } = setup(async () => Response.json({ order: ["x"], endArrival: "2026-12-23T15:00:00.000Z" }));
  const end = { ...a, lat: 50.5, timestamp: 1 };
  const result = await client.plan({ start: a, stops: [{ id: "x", position: a }], departAt: "2026-12-23T07:00:00Z", end });
  expect(result.endArrival).toBe("2026-12-23T15:00:00.000Z");
  expect(JSON.parse(fetchMock.mock.calls[0]![1].body as string)).toMatchObject({ end: { lat: 50.5, lng: 7 } });
  await client.plan({ start: a, stops: [{ id: "x", position: a }] });
  expect(JSON.parse(fetchMock.mock.calls[1]![1].body as string)).not.toHaveProperty("end");
});

test("distribute schickt Start und Ende nur mit lat/lng an /distribute", async () => {
  const answer = { assignments: [{ technicianId: "t", order: ["s"], schedule: [], endAt: "2026-12-23T08:00:00.000Z", workMinutes: 30 }], unassigned: [] };
  const { client, fetchMock } = setup(async () => Response.json(answer));
  const tech = { id: "t", start: { ...a, timestamp: 1 }, end: a, shiftStart: "2026-12-23T07:00:00Z", shiftEnd: "2026-12-23T15:00:00Z" };
  const input = { day: "2026-12-23", parkingMinutes: 5, technicians: [tech], stops: [{ id: "s", lat: 50, lng: 7, serviceMinutes: 30 }] };
  expect(await client.distribute(input)).toEqual(answer);
  const [url, init] = fetchMock.mock.calls[0]!;
  expect(url).toBe("https://gw.example/distribute");
  expect(JSON.parse(init.body as string)).toEqual({ ...input, technicians: [{ ...tech, start: a }] });
});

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

/** Fake-Geoapify: rechnet jede Zelle aus den Koordinaten der Anfrage (Zeit = 1000 × |Δlat|). */
function computingFetch() {
  const bodies: { sources: { location: number[] }[]; targets: { location: number[] }[] }[] = [];
  const fetch = (async (_url: string, init?: RequestInit) => {
    const body = JSON.parse(String(init?.body));
    bodies.push(body);
    const sources_to_targets = body.sources.map((s: { location: number[] }, i: number) =>
      body.targets.map((t: { location: number[] }, j: number) => {
        const time = Math.round(Math.abs((s.location[1] as number) - (t.location[1] as number)) * 1000);
        return { source_index: i, target_index: j, time, distance: time * 10 };
      }),
    );
    return new Response(JSON.stringify({ sources_to_targets }));
  }) as unknown as typeof globalThis.fetch;
  return { fetch, bodies };
}
const line = (n: number) => Array.from({ length: n }, (_, i) => ({ lat: 50 + i / 100, lng: 7 }));
const expected = (pts: { lat: number }[]) => pts.map((a) => pts.map((b) => Math.round(Math.abs(a.lat - b.lat) * 1000)));

describe("createGeoapifyMatrixProvider: Blöcke und Cache", () => {
  it("51 Punkte: Anfragen mit höchstens 1000 Zellen, zusammengesetzt wie eine große", async () => {
    const fake = computingFetch();
    const pts = line(51);
    const result = await createGeoapifyMatrixProvider({ apiKey: "K", fetch: fake.fetch }).matrix(pts);
    expect(fake.bodies.length).toBeGreaterThan(1);
    expect(fake.bodies.every((b) => b.sources.length * b.targets.length <= 1000)).toBe(true);
    expect(result.durationsS).toEqual(expected(pts));
    expect(result.distancesM[3]?.[0]).toBe((result.durationsS[3]?.[0] ?? 0) * 10);
  });

  it("gleiche Punkte (auf 5 Stellen) zählen einmal", async () => {
    const fake = computingFetch();
    const pts = [{ lat: 50, lng: 7 }, { lat: 50.000001, lng: 7 }, { lat: 50.01, lng: 7 }];
    const result = await createGeoapifyMatrixProvider({ apiKey: "K", fetch: fake.fetch }).matrix(pts);
    expect(fake.bodies[0]?.sources).toHaveLength(2);
    expect(result.durationsS).toEqual([[0, 0, 10], [0, 0, 10], [10, 10, 0]]);
  });

  it("Cache: zweite Anfrage kostet nichts, ein neuer Punkt nur seine Zeile und Spalte", async () => {
    const fake = computingFetch();
    const store = new Map<string, { timeS: number; distanceM: number }>();
    const cache = { get: (k: string) => store.get(k), set: (k: string, v: { timeS: number; distanceM: number }) => void store.set(k, v) };
    const provider = createGeoapifyMatrixProvider({ apiKey: "K", fetch: fake.fetch, cache });
    const pts = line(4);
    await provider.matrix(pts);
    expect(fake.bodies).toHaveLength(1);
    expect(await provider.matrix([...pts].reverse())).toEqual({ durationsS: expected([...pts].reverse()), distancesM: expect.any(Array) });
    expect(fake.bodies).toHaveLength(1);
    const more = [...pts, { lat: 51, lng: 7 }];
    expect((await provider.matrix(more)).durationsS).toEqual(expected(more));
    const cellsAsked = fake.bodies.slice(1).reduce((sum, b) => sum + b.sources.length * b.targets.length, 0);
    expect(cellsAsked).toBe(4 + 5); // Spalte der alten Punkte zum neuen + Zeile des neuen
  });
});

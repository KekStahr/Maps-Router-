import { describe, expect, it, vi } from "vitest";
import { createCameraLoader } from "./cameraLoader";

const geo = { features: [{ geometry: { coordinates: [7, 51] }, properties: { id: 1 } }] };
const ok = () => Promise.resolve({ ok: true, json: () => Promise.resolve(geo) } as Response);

describe("createCameraLoader", () => {
  it("lädt einmal und merkt sich das Ergebnis", async () => {
    const fetchFn = vi.fn(ok);
    const load = createCameraLoader("https://x/b.geojson", fetchFn);
    expect(await load()).toHaveLength(1);
    await load();
    expect(fetchFn).toHaveBeenCalledTimes(1);
  });
  it("meldet fehlende Adresse als Fehler", async () => {
    await expect(createCameraLoader("")()).rejects.toThrow();
  });
  it("merkt sich einen Fehlschlag nicht", async () => {
    const fetchFn = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 500 } as Response)
      .mockImplementationOnce(ok);
    const load = createCameraLoader("https://x/b.geojson", fetchFn);
    await expect(load()).rejects.toThrow();
    expect(await load()).toHaveLength(1);
  });
});

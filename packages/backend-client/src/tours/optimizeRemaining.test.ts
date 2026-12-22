import type { StopStatus } from "@maps/domain";
import { expect, test, vi } from "vitest";
import { optimizeRemaining, planRemaining } from "./optimizeRemaining";

const stop = (id: string, status: StopStatus) => ({ id, status, lat: 50, lng: 7 });
const start = { lat: 51, lng: 7 };

test("Erledigte bleiben vorn, der aktuelle Stopp bleibt fest", async () => {
  const optimize = vi.fn(async () => ["c", "d", "b"]);
  const stops = [stop("a", "erledigt"), stop("b", "offen"), stop("c", "unterwegs"), stop("d", "offen")];
  expect(await optimizeRemaining({ optimize }, start, stops)).toEqual(["a", "c", "d", "b"]);
  expect(optimize).toHaveBeenCalledWith(expect.objectContaining({ start, pinFirstStopId: "c" }));
});

test("fragt das Gateway nicht, wenn alles erledigt ist", async () => {
  const optimize = vi.fn(async () => []);
  expect(await optimizeRemaining({ optimize }, start, [stop("a", "erledigt")])).toEqual(["a"]);
  expect(optimize).not.toHaveBeenCalled();
});

test("planRemaining reicht Zeiten durch und stellt Erledigte voran", async () => {
  const plan = vi.fn(async () => ({ order: ["c", "b"], endAt: "2026-12-22T15:00:00Z" }));
  const stops = [stop("a", "erledigt"), { ...stop("b", "offen"), serviceMinutes: 90, windowFrom: "2026-12-22T12:00:00Z" }, stop("c", "offen")];
  const result = await planRemaining({ plan }, start, stops, { mode: "manuell", departAt: "2026-12-22T07:00:00Z" });
  expect(result).toEqual({ order: ["a", "c", "b"], endAt: "2026-12-22T15:00:00Z" });
  const sent = (plan.mock.calls[0] as unknown as [{ stops: { id: string }[] }])[0];
  expect(sent).toMatchObject({ mode: "manuell", departAt: "2026-12-22T07:00:00Z" });
  expect(sent.stops[0]).toMatchObject({ id: "b", serviceMinutes: 90, windowFrom: "2026-12-22T12:00:00Z" });
  expect(sent.stops[1]).not.toHaveProperty("serviceMinutes");
});

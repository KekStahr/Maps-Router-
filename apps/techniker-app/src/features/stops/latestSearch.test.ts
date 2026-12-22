import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createLatestSearch } from "./latestSearch";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("createLatestSearch", () => {
  it("wartet 250 ms und sucht nur den letzten Text", async () => {
    const search = vi.fn(async (q: string) => q.toUpperCase());
    const onResult = vi.fn();
    const s = createLatestSearch(search, onResult, vi.fn());
    s.run("ma");
    await vi.advanceTimersByTimeAsync(100);
    s.run("mar");
    await vi.advanceTimersByTimeAsync(250);
    expect(search).toHaveBeenCalledTimes(1);
    expect(onResult).toHaveBeenCalledWith("mar", "MAR");
  });

  it("verwirft ein altes Ergebnis, das nach dem neuen eintrifft, und bricht die alte Anfrage ab", async () => {
    const resolvers: Record<string, (v: string) => void> = {};
    const signals: Record<string, AbortSignal> = {};
    const search = (q: string, signal: AbortSignal) => {
      signals[q] = signal;
      return new Promise<string>((resolve) => (resolvers[q] = resolve));
    };
    const onResult = vi.fn();
    const s = createLatestSearch(search, onResult, vi.fn());
    s.run("alt");
    await vi.advanceTimersByTimeAsync(250);
    s.run("neu");
    await vi.advanceTimersByTimeAsync(250);
    expect(signals["alt"]?.aborted).toBe(true);
    resolvers["neu"]?.("neu-ergebnis");
    resolvers["alt"]?.("alt-ergebnis");
    await vi.advanceTimersByTimeAsync(0);
    expect(onResult).toHaveBeenCalledTimes(1);
    expect(onResult).toHaveBeenCalledWith("neu", "neu-ergebnis");
  });

  it("meldet nichts mehr nach cancel", async () => {
    const onResult = vi.fn();
    const s = createLatestSearch(async () => "x", onResult, vi.fn());
    s.run("a");
    s.cancel();
    await vi.advanceTimersByTimeAsync(500);
    expect(onResult).not.toHaveBeenCalled();
  });
});

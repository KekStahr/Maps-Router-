import { describe, expect, it } from "vitest";
import { createRateLimiter } from "./createRateLimiter";

describe("createRateLimiter", () => {
  it("erlaubt bis zum Limit und sperrt danach, pro Benutzer getrennt", () => {
    let time = 0;
    const limiter = createRateLimiter({ limit: 2, windowMs: 10_000, now: () => time });
    expect(limiter.hit("a").allowed).toBe(true);
    expect(limiter.hit("a").allowed).toBe(true);
    const blocked = limiter.hit("a");
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterS).toBe(10);
    expect(limiter.hit("b").allowed).toBe(true);
  });

  it("öffnet nach Ablauf des Fensters wieder", () => {
    let time = 0;
    const limiter = createRateLimiter({ limit: 1, windowMs: 1000, now: () => time });
    limiter.hit("a");
    expect(limiter.hit("a").allowed).toBe(false);
    time = 1000;
    expect(limiter.hit("a").allowed).toBe(true);
  });
});

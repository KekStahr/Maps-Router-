import { describe, expect, it } from "vitest";
import { decideStartGate } from "./decideStartGate";

describe("decideStartGate", () => {
  it("zeigt zuerst den Hinweis, egal wie der Standort-Stand ist", () => {
    expect(decideStartGate(null, "explain")).toBe("notice");
    expect(decideStartGate(null, "ok")).toBe("notice");
  });
  it("danach gilt der Stand der Standort-Erlaubnis", () => {
    expect(decideStartGate("2026-01-05T08:00:00Z", "explain")).toBe("explain");
    expect(decideStartGate("2026-01-05T08:00:00Z", "ok")).toBe("ok");
  });
});

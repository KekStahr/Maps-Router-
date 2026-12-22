import { describe, expect, it } from "vitest";
import { LOADING_LINES, loadingLine } from "./loadingLines";

describe("loadingLine", () => {
  it("wechselt die Sprüche der Reihe nach und beginnt wieder vorn", () => {
    expect(loadingLine(0).text).toBe(LOADING_LINES[0]);
    expect(loadingLine(2500).text).toBe(LOADING_LINES[1]);
    expect(loadingLine(5000).text).toBe(LOADING_LINES[2]);
    expect(loadingLine(7500).text).toBe(LOADING_LINES[0]);
  });
  it("zeigt den Server-Hinweis erst nach etwa 10 Sekunden", () => {
    expect(loadingLine(9999).showWakeHint).toBe(false);
    expect(loadingLine(10_000).showWakeHint).toBe(true);
  });
});

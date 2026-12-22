import { describe, expect, it } from "vitest";
import { formatTime } from "./formatTime";
import { telHref } from "./telHref";

describe("telHref", () => {
  it("behält nur Ziffern und das führende Plus", () => {
    expect(telHref("+49 (0)221 123-45")).toBe("tel:+49022112345");
    expect(telHref("0221 / 1234")).toBe("tel:02211234");
  });
});

describe("formatTime", () => {
  it("rechnet in deutsche Zeit", () => {
    expect(formatTime("2026-12-21T13:35:00Z")).toBe("14:35");
    expect(formatTime("2026-07-01T12:05:00Z")).toBe("14:05");
  });
});

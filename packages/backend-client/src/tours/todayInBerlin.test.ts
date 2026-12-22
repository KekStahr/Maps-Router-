import { expect, test } from "vitest";
import { todayInBerlin } from "./todayInBerlin";

test("nimmt den deutschen Tag, nicht den UTC-Tag", () => {
  expect(todayInBerlin(new Date("2026-12-21T23:30:00Z"))).toBe("2026-12-22");
  expect(todayInBerlin(new Date("2026-07-01T21:59:00Z"))).toBe("2026-07-01");
});

import { describe, expect, it } from "vitest";
import { newUuid } from "./uuid";

describe("newUuid", () => {
  it("hat das Format einer UUID v4", () => {
    expect(newUuid()).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });
  it("liefert verschiedene Werte", () => {
    expect(newUuid()).not.toBe(newUuid());
  });
});

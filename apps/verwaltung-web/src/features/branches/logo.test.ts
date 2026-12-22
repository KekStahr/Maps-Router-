import { expect, it } from "vitest";
import { fitSize, isValidLogo, MAX_LOGO_CHARS } from "./logo";

it("verkleinert auf höchstens 96 Pixel und behält das Verhältnis", () => {
  expect(fitSize(960, 480)).toEqual({ width: 96, height: 48 });
  expect(fitSize(300, 600)).toEqual({ width: 48, height: 96 });
  expect(fitSize(1, 4000)).toEqual({ width: 1, height: 96 });
});
it("vergrößert nie", () => expect(fitSize(40, 20)).toEqual({ width: 40, height: 20 }));

it("nimmt nur kleine WebP/PNG-Data-URLs", () => {
  expect(isValidLogo("data:image/webp;base64,AAAA")).toBe(true);
  expect(isValidLogo("data:image/png;base64,AAAA")).toBe(true);
  expect(isValidLogo("data:image/jpeg;base64,AAAA")).toBe(true);
  expect(isValidLogo("data:image/svg+xml;base64,AAAA")).toBe(false);
  expect(isValidLogo("data:image/svg+xml,<svg onload=alert(1)>")).toBe(false);
  expect(isValidLogo("data:text/html;base64,AAAA")).toBe(false);
  expect(isValidLogo("javascript:alert(1)")).toBe(false);
  expect(isValidLogo("https://x.de/logo.png")).toBe(false);
  expect(isValidLogo("data:image/webp;base64," + "A".repeat(MAX_LOGO_CHARS))).toBe(false);
  expect(isValidLogo(null)).toBe(false);
});

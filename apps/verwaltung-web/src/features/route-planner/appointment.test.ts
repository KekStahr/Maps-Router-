import { expect, it } from "vitest";
import { appointmentText, fromFields, toFields } from "./appointment";

it("fester Termin: von und bis sind gleich", () => {
  const { windowFrom, windowTo } = fromFields({ kind: "fixed", from: "10:00", to: "" }, "2026-12-22");
  expect(windowFrom).toBe("2026-12-22T09:00:00.000Z");
  expect(windowTo).toBe(windowFrom);
  expect(toFields(windowFrom!, windowTo!)).toEqual({ kind: "fixed", from: "10:00", to: "10:00" });
});

it("Zeitfenster braucht ein Ende nach dem Anfang", () => {
  expect(fromFields({ kind: "window", from: "10:00", to: "09:00" }).windowFrom).toBeUndefined();
  const w = fromFields({ kind: "window", from: "10:00", to: "12:00" }, "2026-12-22");
  expect(appointmentText(w.windowFrom!, w.windowTo!)).toBe("Fenster 10:00 bis 12:00 Uhr");
});

it("ohne Termin kommt nichts zurück", () => {
  expect(fromFields({ kind: "none", from: "10:00", to: "" }).windowFrom).toBeUndefined();
  expect(appointmentText(null, null)).toBe("");
});

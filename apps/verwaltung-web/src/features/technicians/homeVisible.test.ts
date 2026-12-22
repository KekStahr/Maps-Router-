import { expect, it } from "vitest";
import type { FullTour } from "../../data/rows";
import { homeVisible } from "./homeVisible";

const stop = (status: string, arrived_at: string | null = null) => ({ status, arrived_at });
const tour = (stops: ReturnType<typeof stop>[], day_end: { choice: string; arrived_at: string | null } | null = null) =>
  ({ stops, day_end }) as unknown as FullTour;
const at = "2026-12-22T12:00:00Z";

it("zeigt Zuhause nie ohne Tour, vor dem Start und zwischen Kunden", () => {
  expect(homeVisible(undefined, "zuhause")).toBe(false);
  expect(homeVisible(tour([stop("offen"), stop("offen")]), "zuhause")).toBe(false);
  expect(homeVisible(tour([stop("unterwegs"), stop("offen")]), "zuhause")).toBe(false);
  expect(homeVisible(tour([stop("erledigt", at), stop("offen")]), "zuhause")).toBe(false);
});
it("zeigt Zuhause beim letzten Kunden (unterwegs oder dort)", () => {
  expect(homeVisible(tour([stop("erledigt", at), stop("unterwegs")]), "zuhause")).toBe(true);
  expect(homeVisible(tour([stop("erledigt", at), stop("unterwegs", at)]), "zuhause")).toBe(true);
});
it("zeigt Zuhause nach dem letzten Kunden und auf der Heimfahrt", () => {
  expect(homeVisible(tour([stop("erledigt", at)]), "zuhause")).toBe(true);
  expect(homeVisible(tour([stop("erledigt", at)], { choice: "nach-hause", arrived_at: null }), "zuhause")).toBe(true);
});
it("endet der Tag in der Firma, nur auf der Heimfahrt", () => {
  expect(homeVisible(tour([stop("erledigt", at), stop("unterwegs")]), "firma")).toBe(false);
  expect(homeVisible(tour([stop("erledigt", at)]), "firma")).toBe(false);
  expect(homeVisible(tour([stop("erledigt", at)], { choice: "nach-hause", arrived_at: null }), "firma")).toBe(true);
});
it("zeigt Zuhause nicht bei der Filiale", () => {
  expect(homeVisible(tour([stop("erledigt", at)], { choice: "filiale", arrived_at: null }), "zuhause")).toBe(false);
});

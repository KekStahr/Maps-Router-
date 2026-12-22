import { describe, expect, it } from "vitest";
import type { FullStop } from "../../data/rows";
import { detailRows } from "./tourRows";

const stop = (id: string, status: string, extra: Partial<Record<keyof FullStop, unknown>> = {}) =>
  ({ id, label: `Kunde ${id}`, status, arrived_at: null, eta_at: null, last_unreachable_at: null, attempts: 0, outcome_note: null, ...extra }) as unknown as FullStop;

describe("detailRows", () => {
  it("beschreibt jeden Zustand mit Uhrzeit", () => {
    const rows = detailRows([
      stop("a", "erledigt", { arrived_at: "2026-12-22T08:12:00Z" }),
      stop("b", "unterwegs", { eta_at: "2026-12-22T09:40:00Z" }),
      stop("c", "offen"),
      stop("d", "nicht-erreicht", { last_unreachable_at: "2026-12-22T09:42:00Z", outcome_note: "Niemand da", attempts: 2 }),
      stop("e", "uebersprungen"),
    ]);
    expect(rows.map((r) => [r.number, r.kind, r.text, r.extra])).toEqual([
      [1, "done", "Erledigt 09:12", undefined],
      [2, "current", "Unterwegs, Ankunft etwa 10:40", undefined],
      [3, "upcoming", "Noch offen", undefined],
      [4, "unreachable", "Nicht erreicht 10:42", "Niemand da, 2 Versuche"],
      [5, "skipped", "Übersprungen", undefined],
    ]);
  });
});

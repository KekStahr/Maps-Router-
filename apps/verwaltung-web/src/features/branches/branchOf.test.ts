import type { BranchRow } from "@maps/backend-client";
import { expect, it } from "vitest";
import { branchOf, sortBranches } from "./branchOf";

const branch = (id: string, created_at: string): BranchRow => ({ id, name: id, address: id, lat: 1, lng: 1, created_at, company_label: null, icon: "haus", logo: null, phone: null });

it("sortiert nach Anlage, die erste ist die Hauptadresse", () => {
  const sorted = sortBranches([branch("b", "2026-02-01"), branch("a", "2026-01-01")]);
  expect(sorted.map((b) => b.id)).toEqual(["a", "b"]);
});

it("nimmt die gewählte Filiale, sonst die erste", () => {
  const list = [branch("a", "1"), branch("b", "2")];
  expect(branchOf({ branch_id: "b" }, list)?.id).toBe("b");
  expect(branchOf({ branch_id: null }, list)?.id).toBe("a");
  expect(branchOf({ branch_id: "gelöscht" }, list)?.id).toBe("a");
  expect(branchOf({ branch_id: null }, [])).toBeUndefined();
});

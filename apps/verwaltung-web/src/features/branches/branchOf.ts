import type { BranchRow } from "@maps/backend-client";

/** Firma/Filiale eines Technikers: die gewählte, sonst die erste (Hauptadresse). */
export function branchOf(technician: { readonly branch_id: string | null }, branches: readonly BranchRow[]): BranchRow | undefined {
  return branches.find((b) => b.id === technician.branch_id) ?? branches[0];
}

/** Hauptadresse zuerst, dann nach Anlage. */
export function sortBranches(rows: readonly BranchRow[]): BranchRow[] {
  return [...rows].sort((a, b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id));
}

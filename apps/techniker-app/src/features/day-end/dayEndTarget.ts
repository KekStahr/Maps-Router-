import type { DayEndChoice, LatLng } from "@maps/domain";
import { distanceMeters } from "@maps/navigation-core";

export interface Branch extends LatLng {
  readonly id: string;
  readonly name: string;
}

export interface DayEndTarget {
  readonly position: LatLng;
  readonly label: string;
}

/** Nächste Filiale in Luftlinie; `null`, wenn es keine gibt. */
export function nearestBranch(from: LatLng, branches: readonly Branch[]): Branch | null {
  let best: Branch | null = null;
  let bestDistance = Infinity;
  for (const branch of branches) {
    const d = distanceMeters(from, branch);
    if (d < bestDistance) {
      best = branch;
      bestDistance = d;
    }
  }
  return best;
}

/** Ziel nach dem letzten Stopp; `null` = fehlt (keine Heimkoordinaten bzw. Filiale unbekannt). */
export function dayEndTarget(input: {
  readonly choice: DayEndChoice;
  readonly branchId: string | null;
  readonly branches: readonly Branch[];
  readonly home: LatLng | null;
}): DayEndTarget | null {
  if (input.choice === "nach-hause") {
    return input.home ? { position: input.home, label: "Zuhause" } : null;
  }
  const branch = input.branches.find((b) => b.id === input.branchId);
  return branch ? { position: { lat: branch.lat, lng: branch.lng }, label: branch.name } : null;
}

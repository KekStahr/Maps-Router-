import type { BranchRow } from "@maps/backend-client";
import type { Technician } from "../../data/rows";
import type { BranchPin, HomePin } from "../../map/placeElements";
import { iconOf } from "../branches/branchIcons";
import { homeVisible } from "../technicians/homeVisible";
import type { FullTour } from "../../data/rows";

export const branchPins = (branches: readonly BranchRow[]): BranchPin[] =>
  branches.map((b) => ({ id: b.id, lat: b.lat, lng: b.lng, name: b.name, companyLabel: b.company_label, icon: iconOf(b.icon), logo: b.logo }));

/** Zuhause nur, solange der Techniker beim letzten Kunden ist oder nach Hause fährt. */
export function homePins(technicians: readonly Technician[], tours: ReadonlyMap<string, FullTour>): HomePin[] {
  return technicians.flatMap((t) =>
    t.home_lat !== null && t.home_lng !== null && homeVisible(tours.get(t.id), t.end_from)
      ? [{ id: t.id, lat: t.home_lat, lng: t.home_lng, name: t.display_name }]
      : [],
  );
}

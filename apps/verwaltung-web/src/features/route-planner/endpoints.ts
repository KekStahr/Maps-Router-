import type { BranchRow } from "@maps/backend-client";
import type { LatLng } from "@maps/domain";
import type { FullTour, Technician } from "../../data/rows";
import { branchOf } from "../branches/branchOf";

/** Start oder Ende einer Tour: Zuhause des Technikers, eine Filiale oder (nur am Ende) offen. */
export type Place = "home" | "open" | `branch:${string}`;

export interface Resolved {
  readonly position: LatLng;
  readonly label: string;
}

const homeOf = (t: Technician): LatLng | undefined =>
  t.home_lat !== null && t.home_lng !== null ? { lat: t.home_lat, lng: t.home_lng } : undefined;

/** Auswahl für Start (`withOpen` = false) oder Ende. Zuhause nur, wenn eine Adresse hinterlegt ist. */
export function placeOptions(t: Technician, branches: readonly BranchRow[], withOpen: boolean): { value: Place; label: string }[] {
  return [
    ...(homeOf(t) ? [{ value: "home" as const, label: "Zuhause" }] : []),
    ...branches.map((b) => ({ value: `branch:${b.id}` as const, label: b.name })),
    ...(withOpen ? [{ value: "open" as const, label: "Offen (kein Ziel)" }] : []),
  ];
}

export function resolvePlace(place: Place, t: Technician, branches: readonly BranchRow[]): Resolved | undefined {
  if (place === "open") return undefined;
  if (place === "home") {
    const home = homeOf(t);
    return home && { position: home, label: "Zuhause" };
  }
  const branch = branches.find((b) => `branch:${b.id}` === place);
  return branch && { position: { lat: branch.lat, lng: branch.lng }, label: branch.name };
}

const branchPlace = (branch: BranchRow | undefined): Place => (branch ? `branch:${branch.id}` : "open");

/** Standard-Start aus dem Profil: Zuhause (wenn vorhanden) oder seine Filiale. */
export function defaultStart(t: Technician, branches: readonly BranchRow[]): Place {
  return t.start_from === "zuhause" && homeOf(t) ? "home" : branchPlace(branchOf(t, branches));
}

/** Standard-Ende aus dem Profil: Zuhause (wenn vorhanden, sonst offen) oder die gewählte Filiale. */
export function defaultEnd(t: Technician, branches: readonly BranchRow[]): Place {
  if (t.end_from === "zuhause") return homeOf(t) ? "home" : "open";
  return branchPlace(branchOf({ branch_id: t.end_branch_id }, branches));
}

const near = (a: LatLng, b: LatLng) => Math.abs(a.lat - b.lat) < 1e-5 && Math.abs(a.lng - b.lng) < 1e-5;

/** Das gespeicherte Ende einer Tour als Auswahl; ohne gespeichertes Ziel (oder unbekannt) ist sie offen. */
export function endOfTour(tour: Pick<FullTour, "end_lat" | "end_lng">, t: Technician, branches: readonly BranchRow[]): Place {
  if (tour.end_lat === null || tour.end_lng === null) return "open";
  const point = { lat: tour.end_lat, lng: tour.end_lng };
  const home = homeOf(t);
  if (home && near(home, point)) return "home";
  return branchPlace(branches.find((b) => near({ lat: b.lat, lng: b.lng }, point)));
}

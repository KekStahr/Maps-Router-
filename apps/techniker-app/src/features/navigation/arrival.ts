import type { LatLng } from "@maps/domain";
import { distanceMeters } from "@maps/navigation-core";

/** Ab hier erscheint der große Knopf "Erledigt". */
export const DONE_RADIUS_M = 50;
/** Ab hier wird beim Stopp einmal "angekommen" gemeldet. */
export const ARRIVED_RADIUS_M = 60;
/** Ab hier gilt man an der Filiale als angekommen. */
export const BRANCH_RADIUS_M = 100;

/** Luftlinie genügt: der Techniker parkt oft nicht genau vor der Tür. */
export const isWithin = (a: LatLng, b: LatLng, radiusM: number): boolean => distanceMeters(a, b) <= radiusM;

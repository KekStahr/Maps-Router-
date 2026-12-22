import { addStops, planRemaining, reorderStops, type GatewayClient, type PlanResult } from "@maps/backend-client";
import type { LatLng } from "@maps/domain";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Draft } from "./draft";
import { mergeStops, type PlanStop } from "./mergeStops";
import type { FullStop } from "../../data/rows";
import { NoStartError } from "./plannerErrors";
import { deleteOpenStops, firstBranchPosition, readStops, upsertTour } from "./tourWrites";

export interface SaveInput {
  readonly supabase: SupabaseClient;
  readonly gateway: GatewayClient;
  readonly technicianId: string;
  readonly savedStops: readonly FullStop[];
  readonly draft: Draft;
  readonly start: LatLng | undefined;
  /** Ziel der Tour (Zuhause, Filiale); `undefined` = offene Tour. */
  readonly end?: { readonly position: LatLng; readonly label: string } | undefined;
  /** true = "Tour berechnen" (Gateway), false = "Reihenfolge so speichern". */
  readonly optimize: boolean;
  /** auto = das Gateway sortiert, manuell = die Reihenfolge der Verwaltung bleibt. */
  readonly mode: "auto" | "manuell";
  /** Zeiten für die Planung. Fehlt es, kommt nur die Reihenfolge zurück. */
  readonly timing?: {
    readonly departAt: string;
    readonly shiftEnd: string;
    readonly breakMinutes: number;
    readonly serviceMinutesOf: (stop: PlanStop) => number;
  };
}

/** Alle Stopps der Datenbank in der Wunschreihenfolge, unbekannte (neu vom Handy) ans Ende. */
function completeOrder(wanted: readonly string[], inDb: readonly { id: string }[]): string[] {
  const present = new Set(inDb.map((s) => s.id));
  const first = wanted.filter((id) => present.has(id));
  const known = new Set(first);
  return [...first, ...inDb.map((s) => s.id).filter((id) => !known.has(id))];
}

/**
 * Reihenfolge: ZUERST das Gateway (schlägt es fehl, wird nichts geschrieben), danach Tour, Löschen,
 * Anlegen, Umsortieren. Jeder Schritt ist wiederholbar (upsert, Löschen nur offener Ids, Anlegen
 * ohne Duplikate), also darf der Entwurf nach einem Teilfehler stehen bleiben.
 */
export async function saveTour(input: SaveInput): Promise<PlanResult | undefined> {
  const { supabase, gateway, draft } = input;
  const merged = mergeStops(input.savedStops, draft);
  const start = input.start ?? (await firstBranchPosition(supabase));
  if (!start) throw new NoStartError();

  let order = merged.map((s) => s.id);
  let plan: PlanResult | undefined;
  // Ohne Stopps gibt es nichts zu berechnen: das Gateway wird nicht gerufen.
  if (input.optimize && merged.length > 0) {
    const { timing } = input;
    plan = await planRemaining(
      gateway,
      start,
      merged.map((s) => ({
        id: s.id,
        lat: s.lat,
        lng: s.lng,
        status: s.status,
        ...(timing && { serviceMinutes: timing.serviceMinutesOf(s) }),
        // Das Gateway nimmt Termine und Modus nur zusammen mit einer Abfahrtszeit an.
        ...(timing && s.windowFrom && { windowFrom: s.windowFrom }),
        ...(timing && s.windowTo && { windowTo: s.windowTo }),
      })),
      {
        ...(timing && { mode: input.mode, departAt: timing.departAt, shiftEnd: timing.shiftEnd, breakMinutes: timing.breakMinutes }),
        // Das Gateway nimmt ein Ziel nur zusammen mit einer Abfahrtszeit an.
        ...(timing && input.end && { end: input.end.position }),
      },
    );
    order = plan.order;
  }

  const tourId = await upsertTour(supabase, input.technicianId, start, input.mode, input.end);
  await deleteOpenStops(supabase, tourId, draft.removedIds);
  // Frisch lesen: der Techniker kann inzwischen Stopps ergänzt haben (Positionen nicht doppelt vergeben).
  const current = await readStops(supabase, tourId);
  const currentIds = new Set(current.map((s) => s.id));
  const toAdd = draft.added.filter((a) => !currentIds.has(a.id));
  await addStops(supabase, { id: tourId, stops: current }, toAdd);

  const all = await readStops(supabase, tourId);
  if (all.length > 0) await reorderStops(supabase, tourId, completeOrder(order, all));
  return plan;
}

import type { AddressSuggestion } from "@maps/domain";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Device, TourRow } from "./tourRows";

export interface NewStop {
  /** Vom Client erzeugte UUID, damit ein zweiter Versuch nichts doppelt anlegt. */
  readonly id: string;
  readonly address: AddressSuggestion;
  /** Name des Kunden. Fehlt er, steht dort die Adresse. */
  readonly label?: string;
  readonly phone?: string;
  readonly note?: string;
  /** Etage, z. B. "3. OG". */
  readonly floor?: string;
  /** Termin beim Kunden (ISO-Zeit), Gerät und abweichende Dauer in Minuten. */
  readonly windowFrom?: string;
  readonly windowTo?: string;
  readonly device?: Device;
  readonly serviceMinutes?: number;
}

/** Hängt neue Stopps unten an die Tour an. */
export async function addStops(
  supabase: SupabaseClient,
  tour: Pick<TourRow, "id" | "stops">,
  added: readonly NewStop[],
): Promise<void> {
  if (added.length === 0) return;
  const next = Math.max(-1, ...tour.stops.map((s) => s.position)) + 1;
  const rows = added.map(({ id, address, label, phone, note, floor, windowFrom, windowTo, device, serviceMinutes }, i) => ({
    id,
    tour_id: tour.id,
    position: next + i,
    label: label?.trim() || address.label,
    address: address.label,
    lat: address.position.lat,
    lng: address.position.lng,
    phone: phone?.trim() || null,
    note: note?.trim() || null,
    floor: floor?.trim() || null,
    window_from: windowFrom ?? null,
    window_to: windowTo ?? null,
    device: device ?? null,
    service_minutes: serviceMinutes ?? null,
  }));
  const { error } = await supabase.from("tour_stops").upsert(rows, { ignoreDuplicates: true });
  if (error) throw error;
}

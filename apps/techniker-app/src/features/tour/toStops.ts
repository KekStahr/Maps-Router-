import type { Stop } from "@maps/domain";
import type { Device, StopRow } from "@maps/backend-client";

/** Stopp mit dem, was die App zusätzlich braucht. */
export interface AppStop extends Stop {
  /** Wann der Techniker angekommen ist; `null` = noch nicht gemeldet. */
  readonly arrivedAt: string | null;
  /** Termin beim Kunden (ISO), nur wenn vorhanden. */
  readonly windowFrom?: string;
  readonly windowTo?: string;
  readonly device?: Device;
  /** Etage beim Kunden, z. B. "3. OG", nur wenn vom Büro eingetragen. */
  readonly floor?: string;
  /** Geschätzte Ankunft (ISO), nur wenn vorhanden. */
  readonly etaAt?: string;
  /** Wann "Kunde nicht erreicht" zuletzt gemeldet wurde (ISO). */
  readonly lastUnreachableAt?: string;
}

export function toStops(rows: readonly StopRow[]): AppStop[] {
  return [...rows]
    .sort((a, b) => a.position - b.position)
    .map((row) => ({
      id: row.id,
      label: row.label,
      address: row.address,
      position: { lat: row.lat, lng: row.lng },
      status: row.status,
      arrivedAt: row.arrived_at,
      ...(row.note ? { note: row.note } : {}),
      ...(row.phone ? { phone: row.phone } : {}),
      ...(row.window_from ? { windowFrom: row.window_from } : {}),
      ...(row.window_to ? { windowTo: row.window_to } : {}),
      ...(row.device ? { device: row.device } : {}),
      ...(row.floor?.trim() ? { floor: row.floor.trim() } : {}),
      ...(row.eta_at ? { etaAt: row.eta_at } : {}),
      ...(row.last_unreachable_at ? { lastUnreachableAt: row.last_unreachable_at } : {}),
    }));
}

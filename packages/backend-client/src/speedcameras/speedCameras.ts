import type { LatLng } from "@maps/domain";
import type { SupabaseClient } from "@supabase/supabase-js";

export type SpeedCameraKind = "fest" | "mobil";

/** Gemeldeter Blitzer in der Nähe. Von allen Firmen, ohne Angabe, wer ihn gemeldet hat. `own` = selbst gemeldet. */
export interface NearbySpeedCamera {
  readonly id: string;
  readonly kind: SpeedCameraKind;
  readonly lat: number;
  readonly lng: number;
  readonly created_at: string;
  readonly own: boolean;
}

/** Meldungen im Umkreis (Standard 10 km, die Datenbank begrenzt auf 1-25 km). Leer, wenn die Firma den Blitzerwarner nicht freigegeben hat. */
export async function loadSpeedCamerasNear(
  supabase: SupabaseClient,
  { lat, lng }: LatLng,
  radiusM = 10_000,
): Promise<NearbySpeedCamera[]> {
  const { data, error } = await supabase.rpc("speed_cameras_near", { p_lat: lat, p_lng: lng, p_radius_m: radiusM });
  if (error) throw error;
  return data as NearbySpeedCamera[];
}

/**
 * Meldet einen Blitzer (nur Techniker freigegebener Firmen). Gibt die Id zurück.
 * Fehler: Code PT409 = gleicher Blitzer ist schon gemeldet, PT429 = zu viele Meldungen in 24 Stunden.
 */
export async function reportSpeedCamera(
  supabase: SupabaseClient,
  { kind, lat, lng }: { kind: SpeedCameraKind; lat: number; lng: number },
): Promise<string> {
  const { data, error } = await supabase.rpc("report_speed_camera", { p_kind: kind, p_lat: lat, p_lng: lng });
  if (error) throw error;
  return data as string;
}

/** Löscht eine eigene Meldung. `false` = es gibt keine eigene Meldung mit dieser Id. */
export async function deleteSpeedCameraReport(supabase: SupabaseClient, id: string): Promise<boolean> {
  const { data, error } = await supabase.rpc("delete_speed_camera_report", { p_id: id });
  if (error) throw error;
  return data as boolean;
}

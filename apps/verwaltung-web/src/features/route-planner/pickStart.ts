import type { StartFrom } from "@maps/backend-client";
import type { LatLng } from "@maps/domain";

export interface StartSources {
  /** Nur übergeben, wenn die Live-Position aktuell ist. */
  readonly live?: LatLng | undefined;
  /** Wo der Tag laut Büro beginnt. */
  readonly startFrom: StartFrom;
  readonly home: { readonly lat: number | null; readonly lng: number | null };
  /** Firma oder Filiale des Technikers. */
  readonly branch?: LatLng | undefined;
  readonly tourStart?: LatLng | undefined;
}

/** Startpunkt: aktuelle Position, sonst der gewählte Tagesstart, sonst der andere Ort, sonst bisheriger Start. */
export function pickStart({ live, startFrom, home, branch, tourStart }: StartSources): LatLng | undefined {
  if (live) return live;
  const homePoint = home.lat !== null && home.lng !== null ? { lat: home.lat, lng: home.lng } : undefined;
  return (startFrom === "zuhause" ? (homePoint ?? branch) : (branch ?? homePoint)) ?? tourStart;
}

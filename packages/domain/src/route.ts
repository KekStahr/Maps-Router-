import type { LatLng } from "./geo";

/** Art des Fahrmanövers, unabhängig vom Routing-Server. */
export type ManeuverKind =
  | "start"
  | "geradeaus"
  | "leicht-rechts"
  | "rechts"
  | "scharf-rechts"
  | "leicht-links"
  | "links"
  | "scharf-links"
  | "wenden"
  | "kreisverkehr"
  /** Kreisverkehr verlassen: meist schon in der Kreisverkehr-Ansage enthalten, nicht extra ansagen. */
  | "kreisverkehr-verlassen"
  /** Spur halten an Gabelung, z. B. "Rechts halten". */
  | "spur-halten-rechts"
  | "spur-halten-links"
  /** Einfädeln, z. B. auf die Autobahn. */
  | "einfaedeln"
  | "faehre"
  | "auffahrt"
  | "ausfahrt"
  | "ziel";

/** Ein Abbiegehinweis an einer Stelle der Route. */
export interface Maneuver {
  readonly kind: ManeuverKind;
  /** Index in `RouteLeg.shape`, an dem das Manöver stattfindet. */
  readonly shapeIndex: number;
  /** Kurzer Text fürs Banner, z. B. "Rechts abbiegen auf Hauptstraße". */
  readonly instruction: string;
  readonly streetName?: string;
  /** Nummer der Ausfahrt im Kreisverkehr. */
  readonly roundaboutExit?: number;
}

/** Tempolimit auf einem Abschnitt der Route (von/bis Index in `shape`). */
export interface SpeedLimitSpan {
  readonly fromIndex: number;
  readonly toIndex: number;
  /** km/h, `null` = keine Begrenzung (Autobahn), `undefined` = unbekannt. */
  readonly kmh: number | null | undefined;
}

/** Ein Teilstück der Route: von einem Stopp zum nächsten. */
export interface RouteLeg {
  readonly shape: readonly LatLng[];
  readonly maneuvers: readonly Maneuver[];
  readonly speedLimits: readonly SpeedLimitSpan[];
  readonly distanceM: number;
  readonly durationS: number;
}

export interface Route {
  readonly legs: readonly RouteLeg[];
}

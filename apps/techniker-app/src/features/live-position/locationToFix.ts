import type { GpsFix } from "@maps/domain";

interface LocationLike {
  readonly coords: {
    readonly latitude: number;
    readonly longitude: number;
    readonly accuracy: number | null;
    readonly heading: number | null;
    readonly speed: number | null;
  };
  readonly timestamp: number;
}

/** Negative Werte heißen bei den Betriebssystemen "unbekannt". */
const known = (value: number | null): number | undefined => (value !== null && value >= 0 ? value : undefined);

export function locationToFix({ coords, timestamp }: LocationLike): GpsFix {
  const headingDeg = known(coords.heading);
  const speedMps = known(coords.speed);
  const accuracyM = known(coords.accuracy);
  return {
    lat: coords.latitude,
    lng: coords.longitude,
    timestamp,
    ...(headingDeg !== undefined && { headingDeg }),
    ...(speedMps !== undefined && { speedMps }),
    ...(accuracyM !== undefined && { accuracyM }),
  };
}

import type { SpeedCamera } from "./nextCamera";

/** Richtung als Zahl in Grad; "forward"/"backward"/Mehrfachangaben sind ohne Straßengeometrie nicht nutzbar. */
function toDirection(value: unknown): number | null {
  if (typeof value === "number") return Number.isFinite(value) ? ((value % 360) + 360) % 360 : null;
  if (typeof value !== "string" || value.trim() === "") return null;
  const n = Number(value.trim());
  return Number.isFinite(n) ? ((n % 360) + 360) % 360 : null;
}

/** GeoJSON aus `infra/blitzer` in Blitzer-Liste; kaputte Einträge werden übersprungen. */
export function parseCameras(json: unknown): SpeedCamera[] {
  const features = (json as { features?: unknown } | null)?.features;
  if (!Array.isArray(features)) return [];
  const out: SpeedCamera[] = [];
  for (const f of features) {
    const coords = f?.geometry?.coordinates;
    const props = f?.properties ?? {};
    if (!Array.isArray(coords) || typeof coords[0] !== "number" || typeof coords[1] !== "number") continue;
    if (props.id === undefined || props.id === null) continue;
    const maxspeed = typeof props.maxspeed === "string" || typeof props.maxspeed === "number" ? String(props.maxspeed) : null;
    out.push({
      id: String(props.id),
      // Die gehostete Datei zählt als Standblitzer, außer sie nennt den Blitzer ausdrücklich mobil.
      kind: props.kind === "mobil" || props.kind === "mobile" || props.mobile === true || props.type === "mobile" ? "mobil" : "fest",
      position: { lat: coords[1], lng: coords[0] },
      maxspeed,
      directionDeg: toDirection(props.direction),
    });
  }
  return out;
}

/** "50" → "50 km/h"; alles andere ("30 mph", "none") bleibt wie in OSM. `null` = keine Angabe. */
export function formatMaxspeed(maxspeed: string | null): string | null {
  if (!maxspeed) return null;
  return /^\d+$/.test(maxspeed) ? `${maxspeed} km/h` : maxspeed;
}

import type { LatLng } from "@maps/domain";

/** Entschlüsselt Valhallas Polyline. Wichtig: 6 Nachkommastellen, nicht 5 wie bei Google. */
export function decodePolyline6(encoded: string): LatLng[] {
  const points: LatLng[] = [];
  let index = 0;
  let lat = 0;
  let lng = 0;

  const readNumber = (): number => {
    let result = 0;
    let shift = 0;
    let byte: number;
    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);
    return result & 1 ? ~(result >> 1) : result >> 1;
  };

  while (index < encoded.length) {
    lat += readNumber();
    lng += readNumber();
    points.push({ lat: lat / 1e6, lng: lng / 1e6 });
  }
  return points;
}

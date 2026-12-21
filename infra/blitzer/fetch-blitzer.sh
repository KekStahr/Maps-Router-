#!/usr/bin/env bash
# Holt feste Blitzer (OSM highway=speed_camera) aus der Overpass-API und schreibt ein kleines GeoJSON.
# Braucht: curl, jq.   Aufruf:  ./fetch-blitzer.sh
set -euo pipefail

# Gebiet: Süd,West,Nord,Ost (Overpass-Reihenfolge!). Standard: NRW mit Rand.
BBOX="${BBOX:-50.3,5.8,52.6,9.5}"
OUT="${OUT:-blitzer.geojson}"
# TODO prüfen: Overpass-Server war aus dieser Umgebung nicht erreichbar, Adresse laut Overpass-Doku.
OVERPASS_URL="${OVERPASS_URL:-https://overpass-api.de/api/interpreter}"

QUERY="[out:json][timeout:60];node[\"highway\"=\"speed_camera\"](${BBOX});out;"

curl -fsS --retry 3 --data-urlencode "data=${QUERY}" "$OVERPASS_URL" | jq '
  {
    type: "FeatureCollection",
    attribution: "© OpenStreetMap-Mitwirkende, ODbL",
    features: [ .elements[] | select(.type == "node") | {
      type: "Feature",
      geometry: { type: "Point", coordinates: [ .lon, .lat ] },
      properties: {
        id: .id,
        maxspeed: (.tags.maxspeed // null),
        direction: (.tags.direction // .tags["camera:direction"] // null)
      }
    } ]
  }' -c > "$OUT"

echo ">> $(jq '.features | length' "$OUT") Blitzer in $OUT ($(du -h "$OUT" | cut -f1))"

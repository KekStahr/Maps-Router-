#!/usr/bin/env bash
# Baut die Valhalla-Routing-Kacheln für ein Gebiet (läuft lokal oder in GitHub Actions).
# Braucht: docker, curl. Ergebnis liegt in $OUT_DIR (Standard: infra/valhalla/data/valhalla).
#
# Aufruf:  REGION_PBF_URL=https://download.geofabrik.de/... ./build-tiles.sh
set -euo pipefail

REGION_PBF_URL="${REGION_PBF_URL:-https://download.geofabrik.de/europe/germany/nordrhein-westfalen-latest.osm.pbf}"
VALHALLA_IMAGE="${VALHALLA_IMAGE:-ghcr.io/valhalla/valhalla:3.9.3}"
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT_DIR="${OUT_DIR:-$HERE/data/valhalla}"
PBF_FILE="$HERE/data/region.osm.pbf"

mkdir -p "$OUT_DIR" "$HERE/data"

echo ">> Lade Kartendaten: $REGION_PBF_URL"
curl -fL --retry 3 -o "$PBF_FILE" "$REGION_PBF_URL"

# Wichtig: Im Container liegt alles unter /data/valhalla. Genau dieser Pfad
# steht danach in valhalla.json und wird auch im Serving-Image benutzt.
echo ">> Baue Kacheln mit $VALHALLA_IMAGE (kann je nach Gebiet 10 bis 60 Minuten dauern)"
docker run --rm \
  -v "$OUT_DIR:/data/valhalla" \
  -v "$PBF_FILE:/data/region.osm.pbf:ro" \
  "$VALHALLA_IMAGE" bash -euo pipefail -c '
    cd /data/valhalla
    mkdir -p tiles
    valhalla_build_config \
      --mjolnir-tile-dir /data/valhalla/tiles \
      --mjolnir-tile-extract /data/valhalla/tiles.tar \
      --mjolnir-timezone /data/valhalla/timezones.sqlite \
      --mjolnir-admin /data/valhalla/admins.sqlite > valhalla.json
    valhalla_build_timezones > timezones.sqlite
    valhalla_build_admins -c valhalla.json /data/region.osm.pbf
    valhalla_build_tiles -c valhalla.json /data/region.osm.pbf
    valhalla_build_extract -c valhalla.json -v
    # Einzelkacheln werden nicht mehr gebraucht, nur noch die .tar
    rm -rf tiles
  '

echo ">> Fertig. Ergebnis in $OUT_DIR:"
ls -lh "$OUT_DIR"

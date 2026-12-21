#!/usr/bin/env bash
# Schneidet aus dem Protomaps-Weltkarten-Build eine regionale PMTiles-Datei (Vektorkacheln).
# Braucht das Programm "pmtiles" (go-pmtiles, https://github.com/protomaps/go-pmtiles/releases)
# oder Docker (Image protomaps/go-pmtiles).
#
# Aufruf:  ./extract-region.sh            (NRW, Standardwerte)
set -euo pipefail

# NRW als Rechteck: West,Süd,Ost,Nord (Längengrad/Breitengrad). Etwas Rand drum herum.
BBOX="${BBOX:-5.8,50.3,9.5,52.6}"
MAXZOOM="${MAXZOOM:-15}"
OUT="${OUT:-nrw.pmtiles}"

# TODO prüfen: genaue URL des täglichen Builds. Angenommen: https://build.protomaps.com/YYYYMMDD.pmtiles
# (Doku: https://docs.protomaps.com/basemaps/downloads). Datum von gestern, weil heute evtl. noch nicht fertig.
BUILD_DATE="${BUILD_DATE:-$(date -u -d 'yesterday' +%Y%m%d)}"
SOURCE="${SOURCE:-https://build.protomaps.com/${BUILD_DATE}.pmtiles}"

echo ">> Quelle: $SOURCE"
echo ">> Gebiet: $BBOX, bis Zoom $MAXZOOM -> $OUT"

# Syntax laut https://docs.protomaps.com/pmtiles/cli
if command -v pmtiles >/dev/null 2>&1; then
  pmtiles extract "$SOURCE" "$OUT" --bbox="$BBOX" --maxzoom="$MAXZOOM"
else
  docker run --rm -v "$PWD:/out" protomaps/go-pmtiles \
    extract "$SOURCE" "/out/$OUT" --bbox="$BBOX" --maxzoom="$MAXZOOM"
fi
ls -lh "$OUT"

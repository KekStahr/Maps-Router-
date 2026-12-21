#!/usr/bin/env bash
# Erster Start: Datenbank aus einem Photon-Dump importieren (dauert, braucht Festplatte).
# Danach: nur noch "serve". Die Datenbank liegt auf der Festplatte unter $PHOTON_DATA_DIR.
set -euo pipefail

: "${PHOTON_DUMP_URL:?PHOTON_DUMP_URL fehlt (Dump von https://download1.graphhopper.com/public/)}"

if [ ! -d "$PHOTON_DATA_DIR/photon_data" ]; then
  echo ">> Erster Start: importiere $PHOTON_DUMP_URL"
  # Dump wird gestreamt und entpackt, ohne dass die große Datei auf der Platte landet.
  # Kommandos laut docs/usage.md: import -import-file -  (stdin), -country-codes, -languages
  curl -fL --retry 3 "$PHOTON_DUMP_URL" | zstd --stdout -d | \
    java $PHOTON_JAVA_OPTS -jar /photon.jar import \
      -data-dir "$PHOTON_DATA_DIR" \
      -import-file - \
      -country-codes "$PHOTON_COUNTRY_CODES" \
      -languages "$PHOTON_LANGUAGES"
else
  echo ">> Datenbank vorhanden, überspringe Import"
fi

exec java $PHOTON_JAVA_OPTS -jar /photon.jar serve \
  -data-dir "$PHOTON_DATA_DIR" \
  -listen-ip 0.0.0.0 \
  -listen-port 2322

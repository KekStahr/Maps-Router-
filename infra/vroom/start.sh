#!/usr/bin/env bash
# Schreibt die Config mit Adresse des Valhalla-Servers und startet das Original-Skript.
set -euo pipefail
mkdir -p /conf
sed -e "s|\${VALHALLA_HOST}|${VALHALLA_HOST}|g" \
    -e "s|\${VALHALLA_PORT}|${VALHALLA_PORT}|g" \
    /config.yml.template > /conf/config.yml
# Das Original-Skript kopiert /conf/config.yml nach /vroom-express/config.yml
exec /bin/bash /docker-entrypoint.sh

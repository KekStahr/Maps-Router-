# VROOM (vroom-express) mit Valhalla als Rechner für Fahrzeiten.
# TODO prüfen: neueres Tag auf https://github.com/VROOM-Project/vroom-docker/pkgs/container/vroom-docker
FROM ghcr.io/vroom-project/vroom-docker:v1.15.0

COPY config.yml.template /config.yml.template
COPY start.sh /start.sh

ENV VROOM_ROUTER=valhalla \
    VALHALLA_HOST=localhost \
    VALHALLA_PORT=8002

# Das Basis-Image hat ENTRYPOINT ["/bin/bash"] und CMD ["/docker-entrypoint.sh"].
# Wir ersetzen nur das CMD durch unser Startskript.
CMD ["/start.sh"]

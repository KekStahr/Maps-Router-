# Valhalla Serving-Image: nur ausliefern, nicht bauen.
# Die Kacheln werden VORHER mit build-tiles.sh gebaut (lokal oder GitHub Actions)
# und liegen dann in infra/valhalla/data/valhalla/ (valhalla.json, tiles.tar, *.sqlite).
#
# Bauen (aus dem Repo-Root):
#   docker build -f infra/valhalla/Dockerfile -t maps-router-valhalla infra/valhalla
ARG VALHALLA_VERSION=3.9.3
FROM ghcr.io/valhalla/valhalla:${VALHALLA_VERSION}

COPY data/valhalla/ /data/valhalla/

# Port 8002 ist der Valhalla-Standard (httpd.service.listen = tcp://*:8002)
EXPOSE 8002

# Zweiter Parameter = Anzahl Threads. Auf Render per Umgebungsvariable änderbar.
ENV VALHALLA_THREADS=2
CMD ["bash", "-c", "exec valhalla_service /data/valhalla/valhalla.json ${VALHALLA_THREADS}"]

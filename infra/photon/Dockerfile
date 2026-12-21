# Photon (Adresssuche). Es gibt kein offizielles Docker-Image, darum bauen wir selbst.
# Photon braucht Java 21 oder neuer (laut docs/usage.md und README von komoot/photon).
FROM eclipse-temurin:21-jre

# TODO prüfen: aktuelle Photon-Version (Release >= 1.4.0 laut docs; 1.3.0 war der zuletzt geprüfte Release)
ARG PHOTON_VERSION=1.3.0

RUN apt-get update && apt-get install -y --no-install-recommends curl zstd ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# TODO prüfen: Dateiname/URL des Release-Jars (Muster photon-<version>.jar angenommen)
RUN curl -fL -o /photon.jar \
    "https://github.com/komoot/photon/releases/download/${PHOTON_VERSION}/photon-${PHOTON_VERSION}.jar"

COPY start.sh /start.sh
RUN chmod +x /start.sh

# Standard laut Docs: Photon hört auf 127.0.0.1:2322; wir öffnen es für das private Netz.
ENV PHOTON_DATA_DIR=/data \
    PHOTON_JAVA_OPTS="-Xmx2g" \
    PHOTON_COUNTRY_CODES=de \
    PHOTON_LANGUAGES=de,en
EXPOSE 2322
CMD ["/start.sh"]

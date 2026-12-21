# Valhalla (Routing + deutsche Ansagen + Tempolimits)

Berechnet Routen und Abbiegehinweise. Wird von der App und von VROOM benutzt.

## Wie es funktioniert
1. **Bauen** (einmalig, schwer): `build-tiles.sh` lädt die Karte (`REGION_PBF_URL`) und baut die Routing-Kacheln (`valhalla_build_config`, `valhalla_build_tiles`, `valhalla_build_extract`).
2. **Ausliefern** (dauerhaft, leicht): Das `Dockerfile` packt die fertigen Kacheln in ein Image auf Basis von `ghcr.io/valhalla/valhalla:3.9.3` und startet `valhalla_service`.
3. In GitHub Actions macht das der Workflow `build-valhalla-tiles.yml` automatisch und lädt das Image nach GHCR. Render zieht es von dort.

Gebiet ändern: nur `REGION_PBF_URL` ändern (Standard: Nordrhein-Westfalen).

## Lokal ausprobieren
```bash
./build-tiles.sh                       # NRW: ca. 20 bis 40 Minuten, braucht ca. 8 GB RAM
docker build -t maps-router-valhalla .
docker run --rm -p 8002:8002 maps-router-valhalla
curl -s localhost:8002/route --data '{"locations":[{"lat":50.88,"lon":7.06},{"lat":50.94,"lon":6.96}],"costing":"auto","directions_options":{"language":"de-DE"}}'
```

## Grobe Größen (Schätzung, NRW)
- Bauen: 8 bis 16 GB RAM, ca. 15 GB Platz. Darum **nicht** auf Render, sondern in GitHub Actions oder auf dem PC.
- Ausliefern: ca. 2 GB RAM, Image ca. 2 bis 3 GB. Ganz Deutschland: ca. 4 GB RAM.
- Keine Festplatte nötig, die Kacheln stecken im Image.

## Kosten auf Render
Private Service `1c-2g` (2 GB): ca. 25 $/Monat für NRW. Ganz Deutschland: `2c-4g` (4 GB), ca. 85 $/Monat.

## Hinweise
- Das Image bleibt privat in GHCR; Render braucht dafür Zugangsdaten (siehe `render.yaml`).
- Tempolimits und Sprache kommen über die Anfrage (`language: de-DE`).

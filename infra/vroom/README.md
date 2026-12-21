# VROOM (Reihenfolge der Stopps optimieren)

`vroom-express` auf Basis des offiziellen Images `ghcr.io/vroom-project/vroom-docker`.
Rechnet Fahrzeiten über Valhalla (`router: valhalla`, Profil `auto`). Port 3000.

## Einstellungen (Umgebungsvariablen)
| Name | Standard | Bedeutung |
|---|---|---|
| `VALHALLA_HOST` | `localhost` | Adresse des Valhalla-Servers (auf Render: interner Hostname) |
| `VALHALLA_PORT` | `8002` | Port von Valhalla |

## Bauen und lokal starten
```bash
docker build -t maps-router-vroom .
# Valhalla läuft schon auf dem Host (Port 8002):
docker run --rm -p 3000:3000 -e VALHALLA_HOST=host.docker.internal maps-router-vroom
curl localhost:3000/health
```

## Größe
Sehr klein: ca. 512 MB RAM reichen für Touren mit einigen Dutzend Stopps, keine Festplatte.

## Kosten auf Render
Private Service `0.5c-512mb`: ca. 7 $/Monat. Bei großen Touren auf `1c-2g` (25 $) erhöhen.

# Eigene Server

Gebiet: Nordrhein-Westfalen (einstellbar über `REGION_PBF_URL`, Geofabrik-Link). Hosting: Render.com, Region Frankfurt (`../render.yaml`).

| Ordner | Aufgabe | Render |
|---|---|---|
| `valhalla/` | Routing + deutsche Ansagen + Tempolimits. Kacheln werden in GitHub Actions gebaut (`.github/workflows/build-valhalla-tiles.yml`) | privat, 2 GB |
| `vroom/` | Reihenfolge der Stopps optimieren (rechnet mit Valhalla) | privat, 512 MB |
| `photon/` | Adresssuche (Deutschland-Dump, kein NRW-Dump verfügbar) | privat, 4 GB + Festplatte |
| `tiles/` | Skript für die Kartendatei (PMTiles), statisch ausliefern | kein Service |
| `blitzer/` | Skript für feste Blitzer (OSM) als GeoJSON | kein Service |

Jeder Ordner hat eine eigene `README.md` mit Bauen, lokalem Start, RAM/Platz und Kosten.

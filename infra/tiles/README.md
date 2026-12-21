# Kartenkacheln (PMTiles)

Eine einzige Datei `nrw.pmtiles` mit allen Vektorkacheln für NRW. Die Karte in App und Web (MapLibre) liest sie direkt per HTTP-Range-Abfragen. Kein Kachel-Server nötig.

## Erzeugen
```bash
./extract-region.sh                 # NRW, Zoom bis 15
BBOX=6.9,50.8,7.2,51.0 OUT=koeln.pmtiles ./extract-region.sh   # anderes Gebiet
```
Quelle ist der tägliche Protomaps-Build (Welt, ca. 120 GB). `pmtiles extract` holt nur die passenden Teile.
Erwartete Größe NRW: grob 1 bis 3 GB (Schätzung, TODO prüfen). Weniger mit `MAXZOOM=14`.
Neu erzeugen: alle paar Monate reicht.

## Ausliefern (statische Datei)
Wichtig: Der Host muss **HTTP-Range-Abfragen** (Teil-Downloads) und **CORS** erlauben.
- Am einfachsten: Objektspeicher mit öffentlicher Datei, z. B. Cloudflare R2 oder S3, CORS für unsere Web-Adresse freigeben.
- Auf Render: kleiner Web-Service (nginx) mit Festplatte, die die Datei enthält (ca. 7 $ + 0,25 $/GB). TODO prüfen: ob Render Static Sites so große Dateien erlauben (Limit nicht geprüft).
- In der Karte: `pmtiles://https://<host>/nrw.pmtiles` (Protokoll-Plugin `pmtiles` für MapLibre).

## Quellenangabe (Pflicht)
Kartendaten © OpenStreetMap-Mitwirkende (ODbL). Basiskarte: Protomaps (Produced Work unter ODbL).
In der App-Karte als Attribution einblenden: `© OpenStreetMap` (mit Link https://www.openstreetmap.org/copyright).

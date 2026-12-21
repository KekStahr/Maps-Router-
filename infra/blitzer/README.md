# Blitzer-Daten (feste Blitzer aus OpenStreetMap)

`fetch-blitzer.sh` fragt die Overpass-API nach `highway=speed_camera` im Gebiet (Standard: NRW) und schreibt `blitzer.geojson`:
ein Punkt je Blitzer mit `id`, `maxspeed` (kann leer sein), `direction` (kann leer sein; Richtung in Grad oder `forward`/`backward`).

```bash
./fetch-blitzer.sh                              # NRW
BBOX=50.8,6.9,51.0,7.2 OUT=koeln.geojson ./fetch-blitzer.sh   # Süd,West,Nord,Ost
```
Braucht `curl` und `jq`. Danach die Datei wie die Karte statisch ausliefern (klein, wenige hundert KB) oder in Supabase Storage legen. Alle paar Wochen neu holen.

## Quellenangabe und Lizenz
Daten © OpenStreetMap-Mitwirkende, Lizenz ODbL. Quelle in der App nennen (z. B. in den Infos). Das GeoJSON enthält die Angabe im Feld `attribution`.
Nur offene OSM-Daten, keine Blitzer.de/SCDB. Rechtlicher Hinweis zur Blitzerwarnung: `docs/research/blitzer-und-recht.md` (Funktion standardmäßig AUS).

## Kosten
Keine eigene Render-Instanz: läuft als Skript (lokal oder per Zeitplan), die Datei liegt bei den Kacheln.

# Photon (Adresssuche beim Tippen)

Liefert Adress-Vorschläge aus OpenStreetMap. Port 2322, Schnittstelle: `/api?q=...`.
Kein offizielles Docker-Image vorhanden, daher baut das `Dockerfile` Java 21 + `photon.jar`.

## Wie kommen die Daten rein? (einfachster robuster Weg)
Photon kann Daten auf zwei Arten laden (laut `docs/usage.md` von komoot/photon):
1. **Fertiger Dump** von `https://download1.graphhopper.com/public/` (wöchentlich, Länder-Dumps) per `-import-file`. **Das nutzen wir.**
2. Eigene Nominatim-Datenbank (PostgreSQL) importieren. Sehr schwer (viel RAM, Stunden), nur nötig, wenn man genau NRW will.

Es gibt **keinen NRW-Dump**, nur Deutschland. Wir laden also Deutschland (`-country-codes de`).
Das kostet mehr Platz und RAM als nur NRW. Ein späterer Umstieg auf Option 2 (nur NRW) ist möglich, wenn die Kosten stören.

## Einstellungen
| Name | Standard | Bedeutung |
|---|---|---|
| `PHOTON_DUMP_URL` | (Pflicht) | Link zum Dump `.jsonl.zst` | 
| `PHOTON_COUNTRY_CODES` | `de` | Länderfilter beim Import |
| `PHOTON_LANGUAGES` | `de,en` | Sprachen der Namen |
| `PHOTON_JAVA_OPTS` | `-Xmx2g` | Java-Speicher; bei Importfehlern erhöhen |

TODO prüfen: genauer Dateiname des Deutschland-Dumps (Verzeichnis ist für Automaten gesperrt, bitte im Browser nachsehen) und dass das Format zur Photon-Version passt (Dumps ab Photon 1.0.1 lesbar).

## Lokal ausprobieren
```bash
docker build -t maps-router-photon .
docker run --rm -p 2322:2322 -v photon-data:/data -e PHOTON_DUMP_URL=<Link zum Dump> maps-router-photon
curl 'localhost:2322/api?q=Porz+Köln&lang=de'
```

## Größe (Schätzung, TODO prüfen)
- Deutschland: Festplatte ca. 20 bis 30 GB (Planet ca. 95 GB laut Photon-README), RAM 4 GB mit `-Xmx2g` als Start; die Photon-README empfiehlt für Planet 64 GB, für ein Land reicht weniger.
- Erster Start (Import) dauert, danach nur noch der Server.

## Kosten auf Render
Private Service `2c-4g` (ca. 85 $/Monat) + Disk 30 GB (ca. 7,50 $/Monat). Fällt der Import mit 4 GB durch: `4c-8g` (ca. 135 $).

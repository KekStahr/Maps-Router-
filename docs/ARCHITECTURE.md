# Architektur

## Grundregeln
1. **Kleine Dateien.** Eine Datei = eine Aufgabe. Ab ~150 Zeilen wird geteilt.
2. **Ordner nach Feature, nicht nach Technik.** Alles zur Blitzer-Warnung liegt in `features/blitzer/`, nicht verstreut auf `components/`, `hooks/`, `utils/`.
3. **Abhängigkeiten zeigen nur nach unten:** `apps` → `packages` → `domain`. Nie umgekehrt. `domain` und `navigation-core` kennen weder React noch Server.
4. **Jeder Ordner hat eine README** mit: Was ist drin? Wer benutzt mich? Wen benutze ich?
5. **Namen sagen, was passiert:** `optimizeStopOrder.ts`, `detectOffRoute.ts`, nicht `utils.ts` oder `helper.ts`.

## Testphase (kostenlos) vs. Ausbaustufe
| Aufgabe | Testphase (0 €) | Ausbaustufe (eigene Server) |
|---|---|---|
| Route, Ansagen, Tempolimits | Geoapify Free | Valhalla |
| Reihenfolge | Geoapify-Matrix + `packages/tour-optimizer` | VROOM |
| Adresssuche | Geoapify Free | Photon |
| Zugang | `backend/gateway` auf Render Free | gleiches Gateway, bezahlter Plan |
Umschalten per `ROUTING_PROVIDER=geoapify|selfhosted` im Gateway. Siehe `render.yaml`.

## Bausteine (alles offen, keine Google/Apple-Daten)

| Aufgabe | Werkzeug | Warum |
|---|---|---|
| Karte anzeigen (Handy) | MapLibre React Native (Expo) | Open Source, 3D-Neigung, eigene Kartenstile |
| Karte anzeigen (Büro) | MapLibre GL JS | Gleicher Kartenstil wie im Handy |
| Kartendaten | OpenStreetMap, als Kacheln für Deutschland (Protomaps/OpenFreeMap) | Frei nutzbar mit Quellenangabe |
| Route + Abbiegehinweise | Valhalla (eigener Server) | Deutsche Ansagen eingebaut („In 100 Metern…“), Tempolimits aus OSM |
| Beste Reihenfolge der Stopps | VROOM (eigener Server) | Startet beim Techniker, Ende offen, rechnet mit Valhalla |
| Adresssuche beim Tippen | Photon (eigener Server) | OSM-Adressen, schnell beim Tippen |
| Logins, Rechte, Live-Positionen | Supabase (Postgres + Realtime + Row-Level-Security) | Rechte direkt in der Datenbank: Techniker sehen technisch keine fremden Routen |
| Blitzer | OSM `highway=speed_camera` | Offene Daten, keine geklauten Datenbanken |
| Sprachansagen | Handy-Sprachausgabe (expo-speech, Deutsch) | Kein Extra-Dienst nötig |

## Datenfluss: Tour planen
```
Verwaltung tippt Adressen  →  Photon (Adresse → Koordinate)
        ↓
VROOM (beste Reihenfolge ab Techniker-Position)  ←  Valhalla (Fahrzeiten)
        ↓
Supabase speichert Tour  →  Realtime  →  Techniker-App
        ↓
Valhalla (Route + Ansagen + Tempolimits)  →  navigation-core  →  Bildschirm + Stimme
```
Neue Adresse unterwegs: gleicher Weg, App zeigt solange den Ladebildschirm mit hüpfendem Van.

## Mehrere Firmen
Viele Firmen nutzen dieselbe App, getrennt wie WhatsApp-Gruppen: Niemand sieht Daten einer anderen Firma oder erfährt, dass es sie gibt.
Jede Tabelle trägt `company_id`, die Datenbank erzwingt die Trennung. Konten gibt es nur per Einladung der eigenen Verwaltung.
Neue Firmen legt nur der Betreiber an (`backend/supabase/README.md`).

## Rechte (wer sieht was, immer nur in der eigenen Firma)

| Daten | Verwaltung | Techniker selbst | Andere Techniker |
|---|---|---|---|
| Live-Position | ✅ alle | ✅ | ✅ nur Auto-Symbol |
| Route + Stopps | ✅ alle | ✅ | ❌ |
| Feierabend-Wahl (Nach Hause / Filiale) | ✅ | ✅ | ❌ |
| Meldungen (losgefahren, angekommen, Feierabend) | ✅ | ❌ | ❌ |
| Heimweg | ❌ | nur auf dem eigenen Handy | ❌ |
| Stopps hinzufügen | ✅ für jeden | ✅ für sich | ❌ |

## Wann ist die Position an?
Ab dem ersten "Losfahren" bis "Nach Hause" (sofort aus) oder bis zur Ankunft an der Filiale.
Danach erst wieder, wenn der Techniker zum nächsten Kunden losfährt.
In Pausen und auf privaten Fahrten schaltet der Techniker sie selbst aus; das Büro sieht dann nur "Pause". Die Datenbank lehnt Positionen außerhalb dieser Zeit ab.

Durchgesetzt per Row-Level-Security in `backend/supabase/migrations/`, nicht nur in der Oberfläche.

## Modell-Aufteilung bei der Arbeit (Claude)
- **Haiku** (günstig): Recherche, Dateien lesen, Ordner sortieren, Nachschlagen.
- **Sonnet** (Mittelklasse): Code schreiben, Tests schreiben.
- **Opus** (Manager): plant, verteilt, prüft jeden Code (Review), springt ein, wenn's hakt.

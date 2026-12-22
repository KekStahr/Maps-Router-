# Verwaltung (Web im Browser)
Das Büro plant die Tour jedes Technikers und sieht alle Fahrzeuge live auf der Karte. Die Karte füllt den Bildschirm, Panels aus dunklem Glas schweben darüber, unten links öffnet das Zahnrad das Menü.
Benutzt: `@maps/backend-client` (Gateway, Touren, Realtime), `@maps/tour-lifecycle` (Phase der Tour), `@maps/design-tokens`, `@maps/domain`, `maplibre-gl`, `@supabase/supabase-js`, React, Vite.
Noch offen: Impressum und Datenschutz (nur Platzhalter, `src/features/legal`).

## Starten
1. `.env` aus `.env.example` anlegen und die drei Werte eintragen.
2. Im Hauptordner: `pnpm install`, dann `pnpm --filter @maps/verwaltung-web dev`.
3. Prüfen: `pnpm --filter @maps/verwaltung-web typecheck`, `... build`, Tests mit `pnpm exec vitest run apps/verwaltung-web`.

| Variable | Bedeutung |
|---|---|
| `VITE_SUPABASE_URL` | Adresse des Supabase-Projekts |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Öffentlicher Schlüssel (kein Service-Schlüssel) |
| `VITE_GATEWAY_URL` | Adresse des Gateways |

Fehlt eine Variable, zeigt die Seite eine Meldung mit den Namen. Schlüssel stehen nie im Code.

## Was ist wo?

| Ordner | Was er tut |
|---|---|
| `src/main.tsx`, `src/App.tsx`, `src/MissingEnv.tsx` | Start, Anmeldung davor, Meldung bei fehlenden Einstellungen |
| `src/Workspace.tsx` | Nach der Anmeldung: Karte als Bühne, Panels, Profilleiste, Menü |
| `src/services/` | Einstellungen, Supabase- und Gateway-Client |
| `src/features/auth/` | Anmeldung, Passwort festlegen, nur Rolle `verwaltung` |
| `src/features/shell/` | Glas-Panel (einklappbar) und Profilleiste unten links |
| `src/features/sheet/` | Menü, das von unten hochfährt: Tabs, Fokusfalle, Escape |
| `src/features/schedule/` | Arbeitszeiten der Firma, Schicht-/Dauerrechnung, Geräte |
| `src/features/settings/` | Einstellungen: Aufbewahrung, Benachrichtigung, Abmelden |
| `src/features/technicians/` | Liste mit Live-Zustand und Tagesleiste, einladen, bearbeiten, entfernen |
| `src/features/tours/` | Ein Hook für alle heutigen Touren |
| `src/features/fleet-map/` | Alle Autos live auf der Karte |
| `src/features/route-planner/` | Adressen, Entwurf, Reihenfolge, Termine, Tour berechnen, Tagesplan |
| `src/features/day-end-board/` | Wer fährt nach Hause oder zur Filiale |
| `src/features/activity/` | Verlauf von heute, Hinweise, Benachrichtigung auf Knopfdruck |
| `src/features/legal/` | Impressum, Datenschutz (Platzhalter), Kartenquellen: klein unten im Menü |
| `src/map/` | MapLibre: Karte, Route, Autos, Stopps |
| `src/styles/`, `src/lib/`, `src/data/` | Design-Variablen und Grundstil, kleine Helfer, Zeilentypen |

Jeder Ordner hat eine eigene `README.md` mit den Dateien.

## Wichtige Regeln
- **Entwurf:** Änderungen an der Stoppliste bleiben lokal (pro Techniker), bis "Tour berechnen" oder "Reihenfolge so speichern" gedrückt wird. Das Handy plant so nicht bei jeder Eingabe neu.
- **Planen:** `Automatisch` lässt das Gateway sortieren, `Manuell` behält die Reihenfolge und rechnet nur Zeiten (`tours.planning`). Das Gateway liefert `schedule`, `endAt`, `warnings`; fehlt `schedule`, zeigt die Seite nur die Reihenfolge. Dauer je Stopp = eigene Angabe, sonst Gerät, sonst Firmenvorgabe, plus Parken.
- **Einladen:** `invite-employee` schickt keine E-Mail, sondern gibt `link` zurück. Die Verwaltung kopiert ihn und schickt ihn selbst.
- **Speichern:** erst das Gateway (`planRemaining`), erst danach wird geschrieben: Tour, Löschen, Anlegen, Umsortieren, Neuladen. Jeder Schritt lässt sich wiederholen. Fehlercode `PT409` heißt: Liste hat sich geändert, neu laden, Entwurf bleibt.
- **Position:** `lat`/`lng` leer = Position aus, `paused_at` gesetzt = nur das Wort "Pause", nie ein Ort.
- **Firma:** `company_id` setzt die Datenbank. Die Seite sendet und zeigt nur die eigene Firma.
- **Datenschutz:** keine Logs mit Ort, Kunde oder Token, keine fremden Schriften oder Skripte (nur Kartenbilder von OpenFreeMap).
- Karte: MapLibre 6, Stil `https://tiles.openfreemap.org/styles/liberty` mit deutschen Namen, kleine Quellenangabe immer sichtbar.
- **Schrift:** Manrope aus dem Paket `@fontsource-variable/manrope`, keine fremden Server. Farben und Schrift stehen in `@maps/design-tokens` (`dispatch.ts`).

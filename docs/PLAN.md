# Phasenplan

## Phase 0: Fundament (ca. 1–2 Tage)
- Server in Deutschland aufsetzen: Valhalla, VROOM, Photon, Kartenkacheln (Docker).
- Test: deutsche Ansagen + Tempolimits kommen sauber raus.
- Leere App auf einem echten Handy mit Karte + eigenem Kartenstil.
- Monorepo-Gerüst (TypeScript, pnpm), Lint, Tests.

## Phase 1: MVP, „Tour fahren“ (ca. 4–6 Tage)
- Login mit Rollen: Verwaltung / Techniker.
- Verwaltung (Web): Techniker wählen → Adressen untereinander eintippen (mit Vorschlägen) → „Tour berechnen“.
- App optimiert Reihenfolge ab Techniker-Position. Aktueller Abschnitt **dick blau**, nächster **hellblau, blass**.
- Techniker-App: Auto-Symbol live, Abbiege-Banner, deutsche Sprachansagen, Neuberechnung bei Abweichung.
- Jederzeit Adresse dazu → neu sortieren → Ladebildschirm mit hüpfendem Van + Sprüchen.
- Live-Positionen: Verwaltung sieht alle Autos, Techniker sehen nur Kollegen-Autos (keine Routen).

- Mehrere Firmen, strikt getrennt. Mitarbeiter kommen per Einladung dazu.
- Meldungen ans Büro (losgefahren, angekommen, Feierabend), Position geht nach Feierabend automatisch aus.
- Ankunftszeit pro Stopp, Anruf-Knöpfe, kurze Notiz beim Erledigen. Bewusst kein Chat.

## Phase 2: „Wie ein echtes Navi“ (ca. 3–4 Tage)
- Tempolimit-Schild + aktuelle Geschwindigkeit.
- Blitzer-Warnung mit eigenem Warnton (standardmäßig aus, siehe Recht).
- Angekommen/Erledigt-Knopf, Notiz + Telefonnummer pro Stopp.
- Feierabend: „Nach Hause“ / „Zurück zur Filiale“ → nur Verwaltung sieht das.

## Phase 3: Feinschliff „Gold“ (ca. 3 Tage)
- 3D-Neigung, Auto-Zoom vor Abbiegungen, Nachtmodus.
- Spurempfehlung, wo OSM-Daten vorhanden.
- Ankunftszeiten pro Stopp für die Verwaltung.
- Test mit 1–2 Technikern, dann alle 8.

## Kurz zum Recht
- **Blitzer:** Warnen beim Fahren ist verboten (§23 Abs. 1c StVO, 75 € + 1 Punkt), auch über den Beifahrer. → Bauen, aber standardmäßig aus.
- **Live-Standort der Mitarbeiter (DSGVO):** Nur während Arbeitszeit/aktiver Tour senden, keine Bewegungshistorie speichern, Mitarbeiter kurz schriftlich informieren. Gibt es einen Betriebsrat, muss der zustimmen.

## Offene Fragen an Reşo
1. Handys der Techniker: Android, iPhone oder gemischt?
2. Eigener Server in DE ok (grob 30–50 €/Monat), oder habt ihr schon einen?
3. Dürfen Techniker auch Kollegen Adressen geben oder nur sich selbst?
4. Gibt es einen Betriebsrat?
5. Später: Filial-/Heimatadressen und Logo.

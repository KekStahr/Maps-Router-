# map
Karte (MapLibre): Stil, Auto, Route, Kollegen, Quellenangabe.

| Datei | Was sie tut |
|---|---|
| `NavMap.tsx` | Karte mit Kamera (Ansicht von oben im Ruhezustand, in der Navigation Fahrtrichtung oben, ca. 45 Grad geneigt), Ziel, Kollegen-Symbole |
| `RouteLayers.tsx` | Aktuelle Strecke dick blau mit dunklem Rand, nächste Strecke hellblau (Werte aus `routeStyle`) |
| `OwnCar.tsx` | Eigenes Auto |
| `reduceStyle.ts` | Reine Funktion: Navigationsstil ohne POIs und Beschriftungen außer Straßennamen (getestet) |
| `useNavigationStyle.ts` | Lädt den Kartenstil und filtert ihn; bei Fehler gilt der normale Stil |
| `MapCredit.tsx` | "© OpenStreetMap-Mitwirkende, OpenFreeMap", immer sichtbar |
Auf der Karte des Handys stehen nur das aktuelle Ziel, die Kollegen und (bei eingeschalteter Warnung) Blitzer in der Nähe. Zuhause und Filialen werden dort nie gezeichnet; das aktive Ziel (auch Zuhause oder Filiale am Tagesende) kommt als `target`.

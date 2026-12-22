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
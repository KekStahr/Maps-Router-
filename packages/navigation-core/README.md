# navigation-core
Das Navi-Gehirn, ohne Bildschirm und ohne Netz. Nur reine Funktionen (Zustand rein, Zustand raus), alles mit Tests.
Benutzt: `@maps/domain`. Benutzt von: `apps/techniker-app`.
Noch offen: Blitzer voraus.

## Dateien: Was macht sie, wer nutzt sie?

| Datei | Was sie tut | Wer nutzt sie |
|---|---|---|
| `geometry/distanceMeters.ts` | Luftlinie zwischen zwei Punkten in Metern (Haversine) | fast alles in `geometry/` |
| `geometry/bearingDegrees.ts` | Richtung von A nach B in Grad, Winkelunterschied | `snapToShape`, `detectOffRoute` |
| `geometry/projectOntoSegment.ts` | Nächster Punkt auf einer Strecke (mit Länge-0-Schutz) | `snapToShape` |
| `geometry/cumulativeShapeDistances.ts` | Strecke vom Linienanfang bis zu jedem Punkt | `snapToShape`, `computeLegProgress` |
| `geometry/findNearestSegment.ts` | Nächster Abschnitt in einem Bereich; bei Gleichstand gewinnt der zum Hinweis passende | `snapToShape` |
| `geometry/snapToShape.ts` | Position auf die Routenlinie einrasten: Abschnitt, Abstand zur Linie, gefahrene Strecke. Mit Hinweis (letzter Abschnitt) erst im Fenster suchen, damit Hin-und-zurück-Strecken nicht springen | `computeLegProgress`, `detectOffRoute` |
| `progress/computeLegProgress.ts` | Gefahren / Rest / Restzeit und nächstes Manöver mit Abstand | Banner, Ankunftszeit, `pickAnnouncement` |
| `off-route/detectOffRoute.ts` | Von der Route abgekommen? Mehrere Positionen in Folge zu weit weg oder gegen die Fahrtrichtung | Neuberechnung der Route |
| `announcements/announcementThresholds.ts` | Zeit- und Abstandswerte der Ansagen (nach OsmAnd) | `pickAnnouncement` |
| `announcements/announcementState.ts` | Welche Ansagen pro Manöver schon gesprochen wurden | `pickAnnouncement`, App hält den Zustand |
| `announcements/formatDistanceGerman.ts` | "300 Metern", "1,5 Kilometern" (50-m-Schritte unter 1 km) | `buildManeuverPhrase` |
| `announcements/buildManeuverPhrase.ts` | Deutscher Ansagetext je Manöverart | `pickAnnouncement` |
| `announcements/pickAnnouncement.ts` | Wählt die nächste Ansage (prepare, in X Metern, jetzt), jede nur einmal pro Manöver | Sprachausgabe der App |
| `speed/speedLimitAt.ts` | Tempolimit an einem Punkt der Linie | Tempo-Schild |
| `speed/isSpeeding.ts` | Zu schnell? none / minor (+10) / major (+20) | Tempo-Anzeige (rot) |
| `index.ts` | Gibt alles oben nach außen frei | Apps |

## Typischer Ablauf pro GPS-Position
1. `computeLegProgress(fix, leg, letzterAbschnitt?)` liefert `snap` und `next` (nächstes Manöver; `start` und `kreisverkehr-verlassen` werden übersprungen). `snap.segmentIndex` als Hinweis für die nächste Position merken.
2. `detectOffRoute(state, fix, progress.snap)` entscheidet über Neuberechnung.
3. `pickAnnouncement(state, { maneuver, maneuverIndex, distanceM, speedMps })` liefert ggf. den Text für die Sprachausgabe.
4. `speedLimitAt(leg, progress.snap.segmentIndex)` und `isSpeeding(kmh, limit)` für das Tempo-Schild.

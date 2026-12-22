# navigation
Pro GPS-Position: `stepNavigation` (Fortschritt, Abbiegung, Abweichung, Ansage, Tempolimit) aus `@maps/navigation-core`.

| Datei | Was sie tut |
|---|---|
| `NavigationScreen.tsx` | Karte, Banner, Tempo, Panel, Ladebild bei Neuberechnung |
| `TripPanel.tsx` | Ankunftszeit groß, "Erledigt" mit freiwilliger Notiz, kleiner Knopf wenn weiter als 50 m |
| `useRoute.ts`, `rerouteGate.ts` | Route holen, bei Abweichung neu, eine Anfrage gleichzeitig, Pause nach Fehler |
| `useGuidance.ts`, `stepNavigation.ts` | Pro Position rechnen, Ansagen (`speak.ts`) |
| `useEtaReporting.ts`, `etaReport.ts` | Ankunftszeiten ans Büro (höchstens je Minute, ab 2 min Änderung) |
| `useArrivalMark.ts`, `arrival.ts` | Ankunft innerhalb 60 m einmal melden |
| `Banner.tsx`, `ManeuverArrow.tsx`, `maneuverIcon.ts`, `SpeedBadge.tsx` | Anzeigen |
| `cutShape.ts`, `formatTrip.ts` | Gefahrenen Teil abschneiden, Zeit und Strecke formatieren (getestet) |
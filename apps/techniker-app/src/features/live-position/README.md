# live-position
Eigene Position senden: nur bei laufender Tour, etwa alle 5 s oder 30 m, auch im Hintergrund. Die Datenbank lehnt Positionen ohne gültige Tour ab (Fehler 42501): dann wird still nicht mehr gesendet.

| Datei | Was sie tut |
|---|---|
| `throttle.ts` | Wann gesendet wird (getestet) |
| `sendLivePosition.ts` | Senden und "Position aus" (Werte auf null, Zeile bleibt) |
| `sharing.ts` | Senden an und aus, inklusive Hintergrundaufgabe |
| `livePositionTask.ts` | Hintergrundaufgabe (oberste Ebene definiert), sendet nur bei aktiver Tour |
| `liveStore.ts` | "Senden aktiv" gespeichert, Anzeige "Position an/aus" |
| `useLiveSharing.ts` | Sendet im Vordergrund bei jeder neuen Position |
| `useGpsFix.ts`, `locationToFix.ts`, `gpsLost.ts` | Eine GPS-Quelle, 10 s ohne Signal = verloren (getestet) |
| `useLocationGate.ts`, `LocationGateScreen.tsx` | Erlaubnis mit einfacher Erklärung |
| `decideStartGate.ts` | Erst Hinweis, dann Erlaubnis (getestet) |
| `LocationNoticeScreen.tsx` | "Wann wird mein Standort gesendet?" (Kenntnisnahme, keine Einwilligung) |
| `PositionIndicator.tsx` | Kleines Schild "Position an" / "Position aus" |
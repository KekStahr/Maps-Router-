# pause
"Pause / private Fahrt": Das Büro sieht das Auto nicht, die Tour bleibt wie sie ist. Eigener Ordner, damit man ihn leicht entfernen kann.
Benutzt: `live-position/sharing`, `services/supabase`, `ui`. Benutzt von: `Session.tsx` (ein Aufruf von `usePause`, ein `PauseControl` im Status-Bereich).

| Datei | Was sie tut |
|---|---|
| `usePause.ts` | Pause = Senden stoppen, `live_positions` einmal leeren und `paused_at` setzen. Weiter = `paused_at` leeren. Liest den Stand beim Start aus der eigenen Zeile |
| `PauseControl.tsx` | Knopf "Pause / private Fahrt"; in der Pause ein großer Anzeiger "Pause, Standort aus" mit "Weiter" |

Entfernen: Ordner löschen, in `Session.tsx` `usePause`/`PauseControl` streichen und `active` nur noch aus der Tour-Phase bilden.

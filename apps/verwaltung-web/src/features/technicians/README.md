# technicians
Technikerliste mit Live-Zustand und Tagesleiste, Einladen, Bearbeiten, Entfernen.

| Datei | Was sie tut |
|---|---|
| `phase.ts` | Statustext und Fortschritt aus `tourPhase` (@maps/tour-lifecycle) |
| `liveFreshness.ts` | Position aktuell = höchstens 2 Minuten alt |
| `liveState.ts` | Zustand: fährt, wartet, verspätet (ab 15 min), unbekannt, mit Wort |
| `dayBarMarks.ts`, `DayBar.tsx` | Tagesleiste: Schicht, Stopps als Marken, "jetzt" |
| `useTechnicians.ts` | Lädt alle Techniker (mit eigener Schicht) einmal, `reload` bei Fehler |
| `useCompany.ts` | Eigene Firma: Name, Planungsvorgaben, Speichern |
| `TechnicianList.tsx` | Liste, Auswahl, darunter Planen und Bearbeiten |
| `InviteForm.tsx`, `inviteEmployee.ts` | Einladung über `invite-employee`: zeigt den Link zum Weitergeben, klare Meldung wenn der Dienst fehlt |
| `TechnicianEdit.tsx` | Name, Telefon, Zuhause (privat) und Firma/Filiale getrennt, Tagesstart, eigene Schicht, Entfernen mit Rückfrage |

`homeVisible.ts`: wann das Zuhause eines Technikers im Büro auf der Karte steht. Bearbeiten enthält Tagesstart und -ende (Springer) sowie eigene Pause und Einsatzdauer.

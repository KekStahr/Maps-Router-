# route-planner
Tour eines Technikers planen. Änderungen sind ein lokaler Entwurf und werden erst beim Speichern geschrieben.

| Datei | Was sie tut |
|---|---|
| `draft.ts` | Entwurf (neu, entfernt, Reihenfolge) |
| `mergeStops.ts` | Gespeicherte Stopps plus Entwurf, `arrayMove` |
| `pickStart.ts` | Startpunkt: aktuelle Position, sonst Tagesstart des Technikers (Zuhause oder Firma/Filiale), sonst der andere Ort, sonst bisheriger Start |
| `stopTiming.ts` | "ca. 14:35" und Verspätungshinweis ab 15 Minuten |
| `stopRail.ts` | Linienart pro Stopp (wie auf der Karte) |
| `appointment.ts` | Termin (fest oder Fenster) zwischen Eingabefeldern und ISO-Zeiten |
| `planView.ts`, `PlanTimeline.tsx` | Tagesplan aus der Gateway-Antwort: Ankunft, Arbeit, Abfahrt, Warnungen |
| `saveTour.ts`, `tourWrites.ts` | Speichern: erst Gateway (mit Zeiten, Modus auto/manuell), dann Tour, Löschen, Anlegen, Umsortieren |
| `plannerErrors.ts` | Fehler in deutsche Sätze |
| `useSaveTour.ts`, `useDrafts.ts` | Zustand zum Speichern, Entwürfe pro Techniker |
| `useAddressSuggestions.ts`, `AddressCombobox.tsx` | Adresssuche (250 ms, abbrechbar, ARIA-Combobox) |
| `useRoutePreview.ts` | Route der übrigen Stopps, nur bei geänderten Stopps neu |
| `StopList.tsx`, `StopRow.tsx`, `StopEditForm.tsx` | Liste mit Ziehen und Pfeiltasten, Kundendaten, Termin, Gerät, Dauer |
| `RoutePlanner.tsx` | Fügt alles zusammen: Modus, Adressfeld (Taste N), Liste, Tagesplan |
| `PlannerSection.tsx` | Techniker wählen, dann Planer (Tab "Route planen" im Menü) |

| Datei | Was sie tut |
|---|---|
| `endpoints.ts` | Start und Ende einer Tour: Zuhause, Filiale oder offen; Standard aus dem Profil, gespeichertes Ziel der Tour (getestet) |
| `AddressBias.tsx` | Mittelpunkt der Adresssuche (Hauptadresse), damit Treffer in der Nähe zuerst kommen |

## Stopp-Angaben für den Techniker

Name, Telefon, Etage (max. 50 Zeichen) und "Info für den Techniker" (`note`, max. 2000) lassen sich beim Bearbeiten eines Stopps setzen; alles außer Name und Adresse ist freiwillig. Die Etage von neuen Stopps schreibt `saveTour` nach dem Anlegen nach (`addStops` kennt `floor` noch nicht).

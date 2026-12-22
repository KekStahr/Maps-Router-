# fleet-map
Karte mit allen Autos. Die Farbe des Autos zeigt den Zustand (Türkis fährt, Bernstein wartet, Rot verspätet, Grau unbekannt).

| Datei | Was sie tut |
|---|---|
| `applyLiveChange.ts` | Realtime-Ereignisse direkt anwenden; Pause bleibt, Position aus fällt weg |
| `useLivePositions.ts` | Alles laden, bei jedem SUBSCRIBED neu laden |
| `useVans.ts` | Autos für die Karte, mit Zustand aus `technicians/liveState` |
| `FleetMap.tsx` | Karte, Autos, Route, Stopps |

`placePins.ts`: Filialen immer; Zuhause eines Technikers nur auf dem letzten Stück und auf der Heimfahrt (`technicians/homeVisible.ts`, getestet).

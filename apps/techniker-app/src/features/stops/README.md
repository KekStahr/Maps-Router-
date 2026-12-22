# stops
| Datei | Was sie tut |
|---|---|
| `HomeScreen.tsx` | Karte mit großer Karte unten |
| `NextStopCard.tsx` | "Nächster Stopp" mit "Losfahren" |
| `EmptyCard.tsx` | Keine Tour / Feierabend |
| `QuickActions.tsx`, `text.ts` | Kunde und Büro anrufen, Adresse hinzufügen |
| `stopActions.ts` | Stopp starten, erledigen, Ziel wechseln, nicht erreicht melden, Ankunft melden |
| `AddAddressScreen.tsx`, `useAddressSuggestions.ts`, `latestSearch.ts` | Adresssuche (250 ms, alte Anfragen abbrechen, nur neuester Text) |
| `runAddFlow.ts`, `addAddressFlow.ts` | Hinzufügen, neu sortieren, speichern (bei Konflikt PT409 einmal neu laden) |
## Ankunft und Infofenster

- `arrivalFocus.ts` (in `navigation/`): ab 150 m zum Ziel zoomt die Karte auf 18 mit leichter Neigung, erst ab 190 m wieder heraus. Dazu markiert `map/TargetHighlight` das Gebäude (Ebene "building" der Kacheln, `map/targetBuilding.ts`), sonst ein pulsierender Ring.
- Nahe am Stopp heißt der große Knopf "Angekommen": er meldet die Ankunft wie `useArrivalMark` und öffnet `ArrivalSheet` von unten.
- `arrivalRows.ts` legt die Reihenfolge fest: Name, Adresse, Telefon (Tipp ruft an), Etage, Info vom Büro. Leere Felder fehlen.
- Etage und Info stehen schon vor der Fahrt in `StopFacts` und `NextStopCard`.

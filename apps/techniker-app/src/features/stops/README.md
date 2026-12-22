# stops
| Datei | Was sie tut |
|---|---|
| `HomeScreen.tsx` | Karte mit großer Karte unten |
| `NextStopCard.tsx` | "Nächster Stopp" mit "Losfahren" |
| `EmptyCard.tsx` | Keine Tour / Feierabend |
| `QuickActions.tsx`, `text.ts` | Kunde und Büro anrufen, Adresse hinzufügen |
| `stopActions.ts` | Stopp starten, erledigen, Ankunft melden |
| `AddAddressScreen.tsx`, `useAddressSuggestions.ts`, `latestSearch.ts` | Adresssuche (250 ms, alte Anfragen abbrechen, nur neuester Text) |
| `runAddFlow.ts`, `addAddressFlow.ts` | Hinzufügen, neu sortieren, speichern (bei Konflikt PT409 einmal neu laden) |
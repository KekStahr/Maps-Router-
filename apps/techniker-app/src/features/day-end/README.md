# day-end
Feierabend: "Nach Hause" (Position sofort aus, Heimweg nur auf dem Handy) oder "Zurück zur Filiale" (Position an bis 100 m vor der Filiale).

| Datei | Was sie tut |
|---|---|
| `DayEndChoiceCard.tsx` | Zwei große Knöpfe |
| `saveDayEnd.ts` | Wahl speichern (bei "Nach Hause" erst Senden stoppen) |
| `dayEndTarget.ts` | Nächste Filiale, Ziel bestimmen (getestet) |
| `useDayEndTarget.ts` | Ziel laden (Filiale aus Wahl, Heimat aus Profil) |
| `DayEndNavigation.tsx` | Navigation zum Ziel |
| `branchArrival.ts` | Ziel für die Hintergrundaufgabe merken, Ankunft an der Filiale melden |
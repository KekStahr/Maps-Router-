# day-plan
Unten über dem Panel ein wischbarer Streifen: eine Karte pro Stopp ("Stopp 1, 2 …", Name, Adresse, Ankunft/Termin, Etage/Info), am Ende "Tagesende".

| Datei | Was sie tut |
|---|---|
| `dayPlan.ts` | Reihenfolge (Fertige links), aktueller Stopp, Fokus, Rückfrage beim Überspringen, Kartentexte (getestet) |
| `stopMenu.ts` | Zentrale-Nummer, graue Menüeinträge ohne Nummer, was das Büro freigibt, Fehlertext (getestet) |
| `useDayPlan.ts` | Zustand über den Bildschirmen: Fokus, Zielwechsel, Tagesende-Wahl, "nicht erreicht" |
| `StopCarousel.tsx`, `StopCard.tsx` | Streifen (rastet ein, Fokus in der Mitte, blauer Rand), eine Karte |
| `DayPlanCarousel.tsx` | Streifen mit ⋯, "Hierhin fahren" (während der Fahrt), Nach Hause / Filiale |
| `StopMenuButton.tsx` | ⋯: Kunde anrufen, Zentrale anrufen (Wählscheibe mit Nummer, anrufen tippt der Techniker), Kunde nicht erreichbar |
| `UnreachableSheet.tsx`, `DayPlanOverlays.tsx` | Nach "nicht erreicht": später nochmal / überspringen mit Notiz; Rückfrage "Du überspringst gerade einen Kunden" |

- Ein späterer Stopp als Ziel fragt nach. Ja: der bisherige wird wieder offen, der neue unterwegs (`switchTarget`); Übersprungene bleiben offen.
- "Kunde nicht erreichbar" ruft `report_stop_unreachable` mit `melden` (Status `nicht-erreicht`), danach `spaeter` (ans Ende, wieder offen) oder `ueberspringen`, nur wenn das Büro es erlaubt.
- Die Tagesende-Wahl im Streifen bleibt auf dem Handy (nicht nach Neustart) und wird erst gespeichert, wenn alle Stopps fertig sind: früher speichern würde das Senden der Position beenden.
- Tablet: Karten höchstens 360 breit, Panels höchstens 640 (`PANEL_MAX_WIDTH`), mittig.

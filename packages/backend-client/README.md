# backend-client
Gemeinsamer Zugriff der beiden Apps auf Gateway und Datenbank. Kein React.
Benutzt: `@maps/domain`, `@supabase/supabase-js`. Benutzt von: `apps/verwaltung-web`, `apps/techniker-app`.
Die Apps erzeugen den Supabase-Client selbst und reichen ihn herein.

| Datei | Was sie tut |
|---|---|
| `gateway/createGatewayClient.ts` | Adressvorschläge, Reihenfolge und Route vom Gateway holen, mit Login-Token |
| `gateway/gatewayError.ts` | Fehler mit deutscher Meldung zum Anzeigen |
| `tours/tourRows.ts` | Typen der Datenbank-Zeilen |
| `profile/profileRows.ts` | Typen für Adress-Spalten des Profils (Zuhause, Tagesstart, Filiale) und Filialen |
| `tours/loadTours.ts` | Heutige Touren mit Stopps und Feierabend-Wahl laden |
| `tours/watchTours.ts` | Meldet Änderungen live |
| `tours/addStops.ts` | Neue Stopps unten anhängen |
| `tours/reorderStops.ts` | Reihenfolge speichern |
| `tours/remainingStops.ts` | Noch offene Stopps, der aktuelle zuerst |
| `tours/optimizeRemaining.ts` | Beste Reihenfolge (`optimizeRemaining`) oder Plan mit Uhrzeiten (`planRemaining`), Erledigte und aktueller Stopp bleiben fest |
| `tours/todayInBerlin.ts` | Heutiges Datum in deutscher Zeit |

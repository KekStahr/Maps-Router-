# tour-lifecycle
Der Ablauf eines Arbeitstags: geplant, unterwegs, beim Kunden, Feierabend. Nur reine Funktionen mit Tests.
Benutzt: `@maps/domain`. Benutzt von: `apps/techniker-app`, `apps/verwaltung-web`.

| Datei | Was sie tut |
|---|---|
| `src/tourPhase.ts` | `tourPhase` leitet die Phase aus Tour, Stopps und Feierabend-Wahl ab, `isTracking` sagt, ob das Büro die Position sieht |

Die Meldungen ans Büro und das Abschalten der Position macht die Datenbank selbst
(`backend/supabase/migrations`, Dateien `live_positions` und `activity_triggers`).

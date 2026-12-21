# tour-optimizer
Bestimmt die beste Reihenfolge der Stopps eines Technikers für eine **offene Tour**:
Start an der aktuellen Position, alle Stopps besuchen, keine Rückfahrt.
Reines TypeScript, kein Netzwerk, rechnet in Millisekunden. Hängt nur von `@maps/domain` ab.

```ts
import { optimizeOpenTour, crowFlyMatrix } from "@maps/tour-optimizer";
const { order, totalS } = optimizeOpenTour({ matrix, pinnedFirst: 2 });
```

- `matrix[i][j]` = Fahrzeit in Sekunden von i nach j. Index 0 = Start, 1..n = Stopps in Eingabereihenfolge.
- Die Matrix darf asymmetrisch sein (Einbahnstraßen); alle Verfahren rechnen gerichtet.
- `pinnedFirst` (optional): dieser Stopp bleibt erster Halt (z. B. er fährt schon hin).
- Ergebnis: `order` = Stopp-Indizes 1..n, `totalS` = Gesamtfahrzeit. Immer gleiches Ergebnis bei gleicher Eingabe.
- Verfahren: bis 10 Stopps exakt (Held-Karp), darüber Nearest-Neighbor + 2-opt + Or-opt.
- `crowFlyMatrix(points)`: Notfall-Matrix aus Luftlinie / 30 km/h, falls die Matrix-API ausfällt.

## Dateien

| Datei | Was passiert |
|---|---|
| `src/index.ts` | Öffentliche Schnittstelle |
| `src/types.ts` | Eingabe- und Ergebnis-Typen |
| `src/optimizeOpenTour.ts` | Haupteinstieg: prüft Eingabe, wählt Weg, summiert Zeit |
| `src/solveOpenPath.ts` | Wählt exakt (n <= 10) oder Heuristik |
| `src/pinned.ts` | Fester erster Stopp: Teilproblem für den Rest |
| `src/exact/heldKarp.ts` | Exakte Lösung per dynamischer Programmierung |
| `src/heuristic/nearestNeighbor.ts` | Startlösung: immer zum nächsten Stopp |
| `src/heuristic/twoOpt.ts` | Teilstücke umdrehen, Kosten gerichtet neu berechnet |
| `src/heuristic/orOpt.ts` | 1-3 Stopps umsetzen (auch umgekehrt) |
| `src/heuristic/localSearch.ts` | Mehrere Starts + Verbessern bis nichts mehr geht |
| `src/matrix/cell.ts` | Sicherer Matrix-Zugriff |
| `src/matrix/pathCost.ts` | Kosten eines offenen Wegs |
| `src/matrix/haversine.ts` | Luftlinie zwischen zwei Punkten |
| `src/matrix/crowFlyMatrix.ts` | Luftlinien-Notfall-Matrix |
| `src/testing/randomMatrix.ts` | Zufalls-Generator mit Seed, nur für Tests |

Tests liegen als `*.test.ts` neben dem Code. Ausführen: `pnpm test` im Hauptordner.

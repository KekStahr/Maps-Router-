# techniker-app

Handy-App für Techniker im Transporter: ein Bildschirm, ein nächster Schritt, große Knöpfe. Expo SDK 58 mit eigenem Dev-Build (kein Expo Go), iOS und Android, Karte mit `@maplibre/maplibre-react-native`.

## Was sie benutzt
`@maps/backend-client` (Touren, Stopps, Gateway), `@maps/navigation-core` (Fortschritt, Abweichung, Ansagen, Tempolimit), `@maps/tour-lifecycle` (Phase der Tour), `@maps/design-tokens`, `@maps/domain`.

## Umgebung (nur Umgebungsvariablen, keine Schlüssel im Code)
`EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `EXPO_PUBLIC_GATEWAY_URL` (siehe `.env.example`).

## Aufbau
| Pfad | Inhalt |
|---|---|
| `index.ts`, `src/App.tsx`, `src/Main.tsx` | Start, Anmeldung, Hinweis und Standort-Erlaubnis |
| `src/features/*` | Aufgaben, je Ordner eine README |
| `src/map`, `src/services`, `src/ui` | Karte, Clients, gemeinsame Bausteine |

## Dev-Build (nur beschrieben, nicht ausgeführt)
1. `.env` aus `.env.example` anlegen und füllen.
2. Android: `pnpm exec expo run:android`, iOS (auf einem Mac): `pnpm exec expo run:ios`. Oder ein Dev-Client-Build über EAS.
3. Danach `pnpm exec expo start --dev-client`.
Die Ordner `ios/` und `android/` werden nicht eingecheckt.

## Prüfen
`pnpm --filter @maps/techniker-app typecheck`, `pnpm exec vitest run apps/techniker-app`.
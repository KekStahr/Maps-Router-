# Techniker-App (Handy, Expo / React Native)
Die App im Auto. Ein Bildschirm-Prinzip: Karte + Route, sonst nichts.
- `src/features/navigation/` Abbiege-Banner, Sprachansagen, blaue Route, Neuberechnung
- `src/features/stops/` Stoppliste, Adresse hinzufügen, Angekommen/Erledigt
- `src/features/colleagues/` Auto-Symbole der Kollegen (nur Position)
- `src/features/blitzer/` Blitzer-Warnung + Warnton (standardmäßig AUS)
- `src/features/day-end/` Nach Hause / Zurück zur Filiale
- `src/features/loading/` Ladebildschirm mit hüpfendem Van + Sprüchen
- `src/map/` MapLibre-Karte, Kartenstil, Layer (Route, Auto, Stopps)
- `src/services/` Verbindung zu Supabase + routing-client
- `src/ui/` große, einfache Knöpfe und Bausteine
Benutzt: packages/domain, navigation-core, routing-client, design-tokens

# map
MapLibre-Bausteine ohne Fachwissen über Touren.

| Datei | Was sie tut |
|---|---|
| `createMap.ts` | Karte mit Stil liberty, deutsche Namen, Worker-Adresse für Vite, eigenes "i"-Steuerelement statt der Standard-Quellenangabe |
| `InfoControl.ts` | Das "i" unten rechts: ein Fenster mit Kartenquellen, "Powered by Geoapify", Impressum und Datenschutz; Escape schließt, Fokus kehrt zurück |
| `useMapInstance.ts` | Karte im Container, `styleReady` für Linien |
| `routeGeoJson.ts`, `useRouteLayers.ts` | Route mit Werten aus design-tokens |
| `vanElement.ts`, `useVanMarkers.ts` | Autos als Knöpfe |
| `useStopPins.ts` | Nummerierte Stopps |
| `useFitSelection.ts` | Ausschnitt bei Wechsel von Auswahl oder Route |

| Datei | Was sie tut |
|---|---|
| `usePointMarkers.ts`, `placeElements.ts` | Marker für Filialen (Symbol oder Logo, Name und Gesellschaft beim Darüberfahren) und Zuhause (Haus mit Namen) |

# Recherche: Navi-Gefühl wie Google Maps / Apple Karten

Was wir nachbauen (eigenes Design, keine fremden Grafiken):
- **Abbiege-Banner oben:** Pfeil + Entfernung groß, Straßenname darunter. Apple (iOS 26) nutzt eine kleinere schwebende Leiste.
- **Unten:** Ankunftszeit groß und fett, Restzeit + Restkilometer kleiner (Google Redesign 2025).
- **Tempolimit-Schild unten links**, aktuelle Geschwindigkeit daneben, rot bei Überschreitung (Google: ab +10 km/h roter Text, ab +20 km/h roter Hintergrund). Quelle: developers.google.com/maps/documentation/navigation/ios-sdk/speedometer
- **Route:** kräftiges Blau mit dunklerer Kontur, gefahrener Teil verschwindet. Nächster Abschnitt hellblau, blasser.
- **Während der Fahrt:** keine Geschäfte, keine Symbole, nur Route, Auto, nächster Stopp.
- **Kamera:** Fahrtrichtung oben, 3D-Neigung, vor Abbiegungen automatisch näher ranzoomen (Google „Smart Zoom“ 2026).

Ansage-Zeitpunkte (Startwerte nach OsmAnd, danach testen):
| Ansage | ca. Zeit vorher |
|---|---|
| „In 1,5 Kilometern rechts abbiegen“ | 115 s |
| „In 300 Metern rechts abbiegen“ | 22 s |
| „Jetzt rechts abbiegen“ | ~80 m |
| Neuberechnung bei Abweichung | ~20 s / 250 m |
Quelle: osmand.net/docs/technical/algorithms/voice-prompt-triggering

Mehrere Stopps: Apple/Google sortieren NICHT automatisch. Das machen wir besser (VROOM).

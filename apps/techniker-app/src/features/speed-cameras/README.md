# speed-cameras
Blitzerwarnung, nur wenn das Büro sie erlaubt (`companies.speed_camera_allowed`) und der Schalter in den Einstellungen an ist (nur auf dem Handy, Standard AUS).

| Datei | Was sie tut |
|---|---|
| `nextCamera.ts` | Der Blitzer voraus innerhalb seiner Warnweite (`warnDistanceM`: nach dem Limit des Blitzers, eigenes Tempo zählt nicht; bis 50 km/h 200 m, bis 70 300 m, bis 100 400 m, darüber 500 m; unbekannt 300 m) (Richtung zum Blitzer ±35° zur Fahrtrichtung; hat er eine Richtung, muss sie ±45° zur Fahrtrichtung passen). Getestet |
| `parseCameras.ts` | GeoJSON aus `infra/blitzer` lesen, Tempo-Text |
| `cameraLoader.ts` | Datei von `EXPO_PUBLIC_BLITZER_URL` laden, im Speicher merken |
| `cameraAccess.ts` | Schalter (AsyncStorage), Büro-Erlaubnis, Daten |
| `useSpeedCameraWarning.ts` | Für die Navigation: Blitzer voraus, einmal kurz vibrieren je Blitzer |
| `SpeedCameraBanner.tsx` | Gelber Hinweis oben |

Ohne `EXPO_PUBLIC_BLITZER_URL` oder bei Ladefehler: keine Warnung, die Einstellungen melden „Blitzerdaten sind noch nicht eingerichtet.“
Kein Ton, kein expo-haptics: `Vibration` aus React Native. Daten © OpenStreetMap-Mitwirkende (ODbL).
Richtung: OSM-`direction` ist hier die Richtung, in die der Blitzer misst; `forward`/`backward` werden ohne Straßengeometrie als „keine Richtung“ behandelt.

## Blitzer in der Nähe, Symbole, Melden
| Datei | Was sie tut |
|---|---|
| `cameraKind.ts`, `CameraIcon.tsx` | Standblitzer (Kasten auf Mast) und mobiler Blitzer (Kamera auf Stativ), beide mit rotem Ring; Name und Form je Art (getestet) |
| `nearby.ts` | Radius 10 km, Neuladen nach 3 km oder 5 Minuten, Meldung zu Blitzer, doppelte Stellen zusammenführen (getestet) |
| `useNearbyCameras.ts` | Datei (auf 10 km gekürzt) plus Meldungen der Kollegen; nur bei erlaubtem Büro und eingeschaltetem Schalter |
| `reportForm.ts`, `ReportCameraScreen.tsx` | "Blitzer melden" (Einstellungen): Art wählen, Stelle antippen, melden; nur im Stand (Tempo wird nie angezeigt); eigene Meldung lange drücken zum Löschen (getestet) |

Die gehostete Datei zählt als Standblitzer, außer sie markiert einen Blitzer als mobil. Die Verwaltung (Web) zeigt keine Blitzer.

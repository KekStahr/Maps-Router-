# speed-cameras
Blitzerwarnung, nur wenn das Büro sie erlaubt (`companies.speed_camera_allowed`) und der Schalter in den Einstellungen an ist (nur auf dem Handy, Standard AUS).

| Datei | Was sie tut |
|---|---|
| `nextCamera.ts` | Der Blitzer in den nächsten 500 m voraus (Richtung zum Blitzer ±35° zur Fahrtrichtung; hat er eine Richtung, muss sie ±45° zur Fahrtrichtung passen). Getestet |
| `parseCameras.ts` | GeoJSON aus `infra/blitzer` lesen, Tempo-Text |
| `cameraLoader.ts` | Datei von `EXPO_PUBLIC_BLITZER_URL` laden, im Speicher merken |
| `cameraAccess.ts` | Schalter (AsyncStorage), Büro-Erlaubnis, Daten |
| `useSpeedCameraWarning.ts` | Für die Navigation: Blitzer voraus, einmal kurz vibrieren je Blitzer |
| `SpeedCameraBanner.tsx` | Gelber Hinweis oben |

Ohne `EXPO_PUBLIC_BLITZER_URL` oder bei Ladefehler: keine Warnung, die Einstellungen melden „Blitzerdaten sind noch nicht eingerichtet.“
Kein Ton, kein expo-haptics: `Vibration` aus React Native. Daten © OpenStreetMap-Mitwirkende (ODbL).
Richtung: OSM-`direction` ist hier die Richtung, in die der Blitzer misst; `forward`/`backward` werden ohne Straßengeometrie als „keine Richtung“ behandelt.

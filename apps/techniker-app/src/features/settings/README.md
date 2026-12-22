# settings
Einstellungen des Technikers (von der Startseite aus: Knopf „Einstellungen“).

| Datei | Was sie tut |
|---|---|
| `SettingsScreen.tsx` | Bildschirm: Zuhause, Tagesstart, Blitzerwarner, Quellen, Abmelden |
| `useSettingsData.ts` | Lesen: `profiles(home_address, start_from, branch_id)`, `branches(name)`, `companies(speed_camera_allowed)` |
| `saveSettings.ts` | Schreiben (nur eigene Zeile, RLS): `home_address/home_lat/home_lng`, `start_from` |
| `HomeAddressSection.tsx` | Adresssuche über das Gateway (`useAddressSuggestions`) |
| `StartSection.tsx` | Zuhause / Firma, Filiale nur zum Lesen |
| `CameraSection.tsx` | Schalter mit Bestätigungsdialog (§ 23 Abs. 1c StVO), nur wenn das Büro es erlaubt |
| `settingsLogic.ts` | Reine Teile und Texte (getestet) |

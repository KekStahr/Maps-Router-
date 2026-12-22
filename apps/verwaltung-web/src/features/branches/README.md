# branches
Firmenadresse und Filialen. Die erste Filiale (nach Anlage) ist die Hauptadresse.

| Datei | Was sie tut |
|---|---|
| `useBranches.ts` | Lädt alle Filialen der Firma, Hauptadresse zuerst |
| `branchOf.ts` | Firma/Filiale eines Technikers (gewählte, sonst die erste) und Sortierung |
| `BranchSettings.tsx` | Block "Firmenadresse" unter Einstellungen: anlegen, ändern, entfernen (mit Rückfrage), Adresssuche über das Gateway |

| Datei | Was sie tut |
|---|---|
| `branchIcons.ts`, `BranchIconView.tsx` | Vier Symbol-Vorlagen (Haus, Werkstatt, Lager, Büro) als eigene SVG-Linien |
| `logo.ts` | Logo im Browser auf höchstens 96 x 96 Pixel verkleinern (WebP, sonst PNG), Grenze 70000 Zeichen (getestet) |

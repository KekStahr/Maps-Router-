# auth
Anmeldung mit E-Mail und Passwort, Passwort festlegen (Einladung, Passwort vergessen), Rollenprüfung.

| Datei | Was sie tut |
|---|---|
| `useSession.ts` | Sitzung über onAuthStateChange, merkt Einladungs-/Recovery-Link |
| `useProfile.ts` | Eigene Rolle aus `profiles`, mit erneutem Versuch |
| `LoginForm.tsx` | Anmelden und Passwort vergessen (immer gleiche Antwort) |
| `SetPassword.tsx` | Passwort festlegen, mindestens 10 Zeichen |
| `AuthGate.tsx` | Zeigt je nach Zustand Anmeldung, Passwort, Meldung oder die App; nur `verwaltung` kommt durch |

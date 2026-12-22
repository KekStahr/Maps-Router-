# services
| Datei | Was sie tut |
|---|---|
| `env.ts` | Liest `EXPO_PUBLIC_*` aus der Umgebung, meldet fehlende Werte (`envProblem`) |
| `supabase.ts` | Supabase-Client (Sitzung in AsyncStorage, Token-Erneuerung nur bei aktiver App) |
| `gateway.ts` | Gateway-Client mit dem Token der Sitzung |
| `uuid.ts` | Zufällige UUID für neue Stopps (damit Wiederholen nichts doppelt anlegt) |
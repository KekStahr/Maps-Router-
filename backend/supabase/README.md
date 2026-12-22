# supabase
Datenbank, Rechte (Row-Level-Security) und Live-Änderungen. Eine Migration pro Thema.
Benutzt von: `apps/techniker-app`, `apps/verwaltung-web`. Das Gateway prüft nur die Login-Tokens.

## Firmentrennung
Mehrere Firmen nutzen dieselbe Datenbank und wissen nichts voneinander. Drei Schutzschichten:
1. Jede Tabelle hat `company_id`, jede Regel vergleicht sie mit der Firma des Logins.
2. Fremdschlüssel gelten immer über `(id, company_id)`. Eine Tour kann also gar nicht auf den Techniker einer anderen Firma zeigen.
3. Gelöschte Zeilen werden live nicht gemeldet, weil Realtime dabei keine Rechte prüft.

| Datei | Inhalt |
|---|---|
| `…100_companies.sql` | Firmen |
| `…200_profiles.sql` | Mitarbeiter, Rolle, Firma; `current_company_id()`, `managed_company_id()` |
| `…300_branches.sql` | Filialen |
| `…400_tours.sql` | Tour pro Techniker und Tag; `owns_tour()`, `touch_tour()` |
| `…500_tour_stops.sql` | Stopps; Techniker ändern nur den Fortschritt |
| `…600_tour_stop_functions.sql` | Reihenfolge und Ankunftszeiten speichern |
| `…700_tour_day_end.sql` | Feierabend-Wahl |
| `…800_live_positions.sql` | Aktuelle Position, nur während der Tour, keine Historie |
| `…900_activity_events.sql` | Meldungen ans Büro |
| `…1000_activity_triggers.sql` | Wann es Meldungen gibt und wann die Position ausgeht |
| `…1100_realtime.sql` | Was live gesendet wird |
| `…1200_access_token.sql` | Firma ins Login-Token schreiben |
| `…1300_retention.sql` | Löscht jede Nacht Meldungen und Ankunftszeiten nach höchstens 30 Tagen (pro Firma kürzer einstellbar) |
| `…20261222000100_schedule.sql` | Arbeitszeiten, Termine, Dauer pro Einsatz |
| `…20261222000200_addresses.sql` | `companies.speed_camera_allowed`, `profiles.start_from` und `branch_id`, Reihenfolge der Filialen (`branches.created_at`, die erste ist die Hauptadresse); Techniker ändern nur Zuhause und Tagesstart (Trigger `profiles_guard`); Zuhause-Adressen sehen nur der Techniker selbst und die Verwaltung |
| `…20261222000500_hardening.sql` | Längen- und Zeitprüfungen, Etage, letzte Verwaltung |
| `…20261222000600_stop_outcomes.sql` | Kunde nicht erreicht: Status `nicht-erreicht`/`uebersprungen`, `attempts`, `last_unreachable_at`, `outcome_note`; `report_stop_unreachable(stop, 'melden'\|'spaeter'\|'ueberspringen', note)` (nur der Techniker der Tour; `spaeter`/`ueberspringen` nur mit `companies.tech_may_retry`/`tech_may_skip`); `companies.office_phone`, `branches.phone` |
| `functions/invite-employee/` | Mitarbeiter einladen (nur Verwaltung, nur eigene Firma) |
| `seed.sql` | Beispieldaten mit zwei Firmen, nur lokal |
| `tests/` | pgTAP-Tests: Firmentrennung, Rollen, ein ganzer Arbeitstag |
| `src/` | Führt Migrationen, Seed und Tests ohne Docker aus (PGlite), läuft mit `pnpm test` |

## Einrichten (einmalig)
1. Projekt auf supabase.com anlegen, Region Frankfurt. Unter Authentication die Selbst-Registrierung ausschalten.
2. Aus dem Ordner `backend/`: `supabase link`, dann `supabase db push`. **Ohne** `--include-seed`.
3. Authentication → Hooks → Custom Access Token: `custom_access_token_hook` einschalten.
4. `supabase functions deploy invite-employee` und `supabase secrets set WEB_URL=https://<Verwaltungs-Web>`.
   Dieselbe Adresse unter Authentication → URL Configuration als Redirect-URL erlauben.
5. Eigenen Mailversand (SMTP) eintragen. Der eingebaute von Supabase ist nur zum Testen und stark begrenzt.

6. Prüfen, dass das Löschen läuft: `select * from cron.job;` muss `delete-old-activity` zeigen.

## Neue Firma anlegen (nur Betreiber)
Ersten Nutzer im Dashboard einladen (Authentication → Users), dann im SQL-Editor:
```sql
with firma as (insert into companies (name) values ('Firmenname') returning id)
insert into profiles (id, company_id, display_name, role)
  select '<User-ID>', id, 'Name', 'verwaltung' from firma;
```
Alle weiteren Mitarbeiter lädt diese Verwaltung selbst in der Web-App ein.

## Gut zu wissen
- Ein Login ohne Zeile in `profiles` sieht nichts. Wird ein Profil entfernt, ist auch der Login weg.
- "Nach Hause" schaltet die Position in der Datenbank sofort aus und nimmt danach keine mehr an.
- `reorder_tour_stops` antwortet mit HTTP 409, wenn sich die Stoppliste inzwischen geändert hat: neu laden, neu berechnen.
- Die Tests laufen gegen echtes Postgres, aber mit nachgebautem `auth` (`src/supabaseStub.sql`). Realtime, der Hook in Supabase und `invite-employee` sind damit nicht getestet.

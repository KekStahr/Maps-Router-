# gateway
Der einzige öffentliche Eingang zu unseren Routing-Diensten. Handys und Büro-Web sprechen nur mit ihm.
Er prüft die Anmeldung (Supabase), begrenzt Anfragen pro Benutzer und hält alle Schlüssel (Geoapify) auf dem Server.
Node + [Hono](https://hono.dev), TypeScript, läuft auf Render (`../../render.yaml`, Dienst `gateway`).

- **Benutzt:** `@maps/domain`, `@maps/routing-client` (Anbieter, Adresssuche), `@maps/tour-optimizer` (Reihenfolge).
- **Benutzt von:** `apps/techniker-app`, `apps/verwaltung-web` (nur über HTTP).

## Endpunkte (JSON, außer `/health` nur mit `Authorization: Bearer <Supabase-Token>`)

| Aufruf | Eingabe | Antwort |
|---|---|---|
| `GET /health` | – | `{ "status": "ok" }` |
| `POST /route` | `{ start, stops[] }` (je `{ lat, lng }`, 1–50 Stopps) | domain-`Route` (mit Tempolimits) |
| `POST /optimize` | `{ start, stops: [{ id, position }], pinFirstStopId? }` | `{ order: [Stopp-Ids] }` |
| `POST /optimize` mit `departAt` | zusätzlich `departAt`, `shiftEnd?`, `end?` ({ lat, lng }, fester Endpunkt), `breakMinutes?` (0-120), `mode?` (`auto`/`manuell`), je Stopp `serviceMinutes?` (5-480, sonst 75), `windowFrom?`, `windowTo?` (ISO, von <= bis) | `{ order, schedule: [{ id, arriveAt, startAt, leaveAt, waitS, lateS }], endAt, warnings: [{ kind: "window", stopId } \| { kind: "shift" }] }` (Zeiten ISO) |
| `POST /distribute` | `{ day, parkingMinutes?, technicians: [{ id, start, end?, shiftStart, shiftEnd, breakMinutes? }] (1-10), stops: [{ id, lat, lng, serviceMinutes, windowFrom?, windowTo? }] (1-60) }` | `{ assignments: [{ technicianId, order, schedule, endAt, endArrival?, workMinutes }], unassigned: [{ stopId, reason: "window" \| "shift" }] }` (Zeiten ISO). Verteilen mit geschätzten Fahrzeiten (keine Credits), dann je Techniker echte Matrix seiner Punkte und Optimierung wie `/optimize`; reißt eine Tour dabei Termin oder Schicht, fallen die Stopps zu `unassigned`. Gleiche Mengen- und Gleichzeitigkeitsgrenze wie `/optimize` |
| `GET /addresses?q=&near=lat,lng` (oder `&lat=&lng=`) | Suchtext, optional Position (Treffer in der Nähe zuerst, sonst ganz Deutschland) | bis zu 8 `AddressSuggestion[]` mit vollständigem Label (Straße Nr, PLZ Ort) |

Zeitangaben ohne `departAt` werden abgelehnt (400). `mode: "manuell"` ändert die Reihenfolge nie, rechnet nur Zeiten; `auto` stellt Termine vor kurze Fahrwege. Pause: einmal vor dem ersten Stopp, der später als 6 h nach Abfahrt beginnt. Bei `selfhosted` fehlt noch eine Valhalla-Matrix: der Zeitplan rechnet dort mit Luftlinie / 30 km/h.

**Geoapify-Credits** (Free-Plan 3000/Tag; je Anfrage max(Quellen, Ziele) × min(Quellen, Ziele, 10), höchstens 1000 Zellen, größere Matrizen werden in Blöcke geteilt):
- `/distribute` mit 10 Technikern und 60 Stopps: je Tour Start + Ende + ca. 6 Stopps = 8 Punkte = 64 Credits, zusammen ca. 640. Mit 12 Stopps je Tour (14 Punkte) ca. 140 pro Tour.
- `/optimize` mit 51 Punkten: 4 Blöcke, ca. 1150 Credits (statt einer verbotenen 51×51-Anfrage).
- Jede Zelle bleibt 12 h im Speicher (LRU, max. 50 000 Zellen, `wiring/createMatrixCellCache.ts`). Neu planen mit denselben Adressen kostet nichts, eine neue Adresse nur ihre Zeile und Spalte (bei 14 Punkten ca. 27 Credits). Nach einem Neustart ist der Speicher leer.

Fehler immer als `{ "error": "deutsche Meldung" }`: 400 Eingabe, 401 Anmeldung, 403 Konto ohne Firma, 413 zu groß, 422 keine Route,
429 zu viele Anfragen (mit `Retry-After`), 502/504 Anbieter nicht erreichbar oder zu langsam, 500 Rest.
Antworttexte der Anbieter gehen nie nach außen.

## Einstellungen (nur Umgebungsvariablen, beim Start geprüft)

| Variable | Pflicht | Bedeutung |
|---|---|---|
| `SUPABASE_URL` | ja | `https://<projekt>.supabase.co`, daraus kommen Schlüsselliste (JWKS) und Aussteller |
| `ROUTING_PROVIDER` | nein | `geoapify` (Standard, Testphase) oder `selfhosted` (eigene Server) |
| `GEOAPIFY_API_KEY` | bei `geoapify` | Schlüssel für Route, Matrix, Adressen. Bei `selfhosted` optional (statt Photon) |
| `VALHALLA_URL`, `VROOM_URL` | bei `selfhosted` | auch als `host:port` von Render (`http://` wird ergänzt) |
| `PHOTON_URL` | optional | Adresssuche über eigenen Photon-Server (nur wenn kein Geoapify-Schlüssel) |
| `WEB_ORIGINS` | für die Verwaltung | Web-Adressen, die im Browser zugreifen dürfen (CORS), mit Komma getrennt. Die Handy-App braucht das nicht |
| `PORT` | nein | Standard 10000 (Render) |

## Anmeldung
Supabase signiert Tokens asymmetrisch. Wir laden die öffentlichen Schlüssel von
`<SUPABASE_URL>/auth/v1/.well-known/jwks.json` (`jose`), prüfen Signatur, Aussteller `<SUPABASE_URL>/auth/v1`,
Zielgruppe `authenticated` und Ablauf. Erlaubt: ES256, RS256, EdDSA. **HS256 (altes gemeinsames Geheimnis) wird abgelehnt.**
Die Firma steht als `company_id` im Token. Dafür muss in Supabase der Hook `custom_access_token_hook` eingeschaltet sein
(siehe `../supabase/README.md`), sonst antwortet das Gateway mit 403.

## Was ist wo?

| Datei | Was sie tut |
|---|---|
| `src/main.ts` | Startpunkt: Einstellungen lesen, App bauen, Port öffnen |
| `src/server.ts` | Baut die App: CORS für die Verwaltung, Health offen, alles andere hinter Anmeldung, Mengenbegrenzung, Größenlimit |
| `src/config/gatewayConfig.ts` | Typ der Einstellungen |
| `src/config/loadConfig.ts` | Umgebung lesen und mit zod prüfen (Fehler ohne Werte) |
| `src/auth/authUser.ts` | Typen `AuthUser`, `VerifyToken` |
| `src/auth/extractBearerToken.ts` | Token aus dem `Authorization`-Header holen |
| `src/auth/createJwtVerifier.ts` | Token prüfen (Schlüsselquelle austauschbar) |
| `src/auth/createSupabaseVerifier.ts` | Prüfer mit der JWKS-URL von Supabase |
| `src/auth/authMiddleware.ts` | 401 ohne gültiges Token, 403 ohne Firma, sonst Benutzer in `c.var.user` |
| `src/auth/authTestKeys.ts` | Nur Tests: lokales Schlüsselpaar und Token-Bau |
| `src/rate-limit/createRateLimiter.ts` | Zählfenster im Speicher (120 pro Minute und Benutzer, 600 pro Firma, in `main.ts`) |
| `src/rate-limit/rateLimitMiddleware.ts` | 429 mit `Retry-After` |
| `src/validation/latLngSchema.ts` | Punkt und Höchstzahl Stopps |
| `src/validation/routeRequestSchema.ts` | Body von `/route` |
| `src/validation/optimizeRequestSchema.ts` | Body von `/optimize` (eindeutige Ids, fester Stopp muss existieren) |
| `src/validation/addressQuerySchema.ts` | Query von `/addresses` |
| `src/validation/parseOrThrow.ts` | Schema anwenden, bei Fehler 400 mit Feldnamen |
| `src/validation/readJsonBody.ts` | JSON lesen, kaputtes JSON wird 400 |
| `src/routes/healthRoute.ts` | `GET /health` |
| `src/routes/routeRoute.ts` | `POST /route` |
| `src/routes/optimizeRoute.ts` | `POST /optimize` |
| `src/routes/addressesRoute.ts` | `GET /addresses` |
| `src/errors/apiError.ts` | Eigene Fehlerklasse (Status, deutsche Meldung) |
| `src/errors/toApiError.ts` | Jeden Fehler in eine sichere deutsche Meldung übersetzen |
| `src/errors/handleError.ts` | Hono-Fehler- und 404-Handler, Logging ohne Bodies/URLs |
| `src/wiring/gatewayServices.ts` | Schnittstelle zu den Anbietern (hier setzen Tests ihre Fakes ein) |
| `src/wiring/createServices.ts` | Wählt je `ROUTING_PROVIDER` den Satz Anbieter, 20 s Zeitlimit |
| `src/wiring/createGeoapifyServices.ts` | Geoapify: Route, Matrix, Adressen |
| `src/wiring/createSelfhostedServices.ts` | Valhalla, VROOM, Photon/Geoapify-Adressen |
| `src/wiring/optimizeWithMatrix.ts` | Reihenfolge = Matrix des Anbieters + `optimizeOpenTour` |
| `src/wiring/scheduleWithMatrix.ts` | Zeitplan = Matrix des Anbieters + `optimizeScheduledTour` (`auto`) bzw. `scheduleTour` (`manuell`, Reihenfolge bleibt) |
| `src/routes/distributeRoute.ts` | `POST /distribute`, Parken auf die Arbeitszeit, ms <-> ISO |
| `src/validation/distributeRequestSchema.ts` | Body von `/distribute` (Grenzen, eindeutige Ids, Schicht und Termin von <= bis) |
| `src/wiring/distributeWithMatrix.ts` | Verteilung: `distributeTours` auf `roadEstimateMatrix`, dann je Tour `scheduleWithMatrix`; Ausreißer zu `unassigned` |
| `src/wiring/createMatrixCellCache.ts` | LRU-Cache für Matrix-Zellen (12 h, 50 000 Zellen) |
| `src/wiring/createAddressSearch.ts` | Geoapify (wenn Schlüssel) sonst Photon |
| `src/wiring/createTimeoutFetch.ts` | `fetch` mit Zeitlimit |
| `src/testApp.ts` | Nur Tests: App mit gültigem Token und Fake-Anbietern |
| `Dockerfile` | Zwei Stufen: bündeln mit esbuild, dann schlankes Laufzeit-Image (Kontext = Repo-Wurzel) |

Tests liegen neben den Dateien (`*.test.ts`), ohne echtes Netz.

## Lokal starten
```
pnpm --filter @maps/gateway build
SUPABASE_URL=https://xyz.supabase.co GEOAPIFY_API_KEY=... pnpm --filter @maps/gateway start
```

## Gut zu wissen
- Gratis-Plan auf Render: der Dienst schläft nach Leerlauf, der erste Aufruf danach dauert bis zu etwa einer Minute.
- Die Mengenbegrenzung liegt im Speicher einer Instanz. Bei mehreren Instanzen zählt jede für sich.
- Geoapify-Gratis-Kontingent ist begrenzt: Dienstzeiten/Limits vor dem Echtbetrieb prüfen.

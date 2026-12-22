# routing-client
Kleine Clients für Routing-Dienste. Testphase (kostenlos): Geoapify. Später selbst gehostet: Valhalla (Route + Tempolimits), VROOM (Reihenfolge), Photon (Adresssuche).
Die Apps sprechen nur mit den Schnittstellen `RouteProvider`, `TravelMatrixProvider`, `AddressSearch`; welcher Dienst dahinter steckt, wird an einer Stelle gewählt.
Reines TypeScript mit globalem `fetch`. Jeder Client bekommt `{ baseUrl, fetch? }` (eigenes `fetch` für Tests).
Pro Server ein Ordner; Anfrage bauen, Senden und Antwort umwandeln liegen in getrennten Dateien.

- **Benutzt:** `@maps/domain` (AddressSuggestion, Route, RouteLeg, Maneuver, SpeedLimitSpan, LatLng).
- **Benutzt von:** `apps/*` und `packages/navigation-core` (nur über `src/index.ts`).

## Was ist wo?

| Datei | Was sie tut | Wer nutzt sie |
|---|---|---|
| `src/index.ts` | Öffentliche Schnittstelle des Pakets | Apps, navigation-core |
| `src/http/clientOptions.ts` | Typ `{ baseUrl, fetch? }` | alle Clients |
| `src/http/fetchJson.ts` | GET/POST senden, JSON zurück, Fehler bei Nicht-2xx | alle `fetch*`-Dateien |
| `src/http/routingHttpError.ts` | Fehlerklasse mit Status und Antworttext | `fetchJson.ts`, Apps (Fehleranzeige) |
| `src/http/fakeFetchReturning.ts` | Nur für Tests: falsches `fetch` mit fester Antwort | alle `*.test.ts` der Clients |
| `src/valhalla/fetchRoute.ts` | Route von Start über alle Stopps holen | Apps, navigation-core |
| `src/valhalla/buildRouteRequest.ts` | `/route`-Body (auto, de-DE, Anweisungen, ein Ort pro Stopp) | `fetchRoute.ts` |
| `src/valhalla/mapRouteResponse.ts` | Valhalla-Antwort in domain-`Route` (eine `RouteLeg` pro Stopp) | `fetchRoute.ts` |
| `src/valhalla/decodePolyline6.ts` | Polyline (6 Stellen!) in `LatLng[]` | `mapRouteResponse.ts` |
| `src/valhalla/mapManeuverType.ts` | Valhalla-Manövernummer in `ManeuverKind` | `mapRouteResponse.ts` |
| `src/valhalla/fetchSpeedLimits.ts` | Tempolimits eines Teilstücks holen | Apps, navigation-core |
| `src/valhalla/buildTraceAttributesRequest.ts` | `/trace_attributes`-Body (edge_walk, nur nötige Felder) | `fetchSpeedLimits.ts` |
| `src/valhalla/mapSpeedLimits.ts` | Kanten in `SpeedLimitSpan[]` (0 = unbekannt, "unlimited" = `null`) | `fetchSpeedLimits.ts` |
| `src/valhalla/valhallaTypes.ts` | Typen der Valhalla-Antworten (nur gelesene Felder) | alle Dateien in `valhalla/` |
| `src/valhalla/fixtures/*.json` | Echte Beispielantworten für Tests | Tests |
| `src/vroom/optimizeStopOrder.ts` | Beste Stopp-Reihenfolge holen, optional ersten Stopp festhalten | verwaltung-web, techniker-app |
| `src/vroom/buildOptimizeRequest.ts` | VROOM-Body: ein Fahrzeug, nur Start, Jobs = Stopps | `optimizeStopOrder.ts` |
| `src/vroom/mapOptimizeResponse.ts` | Job-Schritte in Stopp-Ids; Fehler bei nicht eingeplanten Stopps | `optimizeStopOrder.ts` |
| `src/vroom/vroomTypes.ts` | Typen für VROOM-Antwort und `StopToOrder` | alle Dateien in `vroom/` |
| `src/vroom/fixtures/response.json` | Beispielantwort für Tests | Tests |
| `src/photon/addressSearch.ts` | Schnittstelle `AddressSearch` (Geocoder austauschbar) | Apps (Adressfeld), Photon-Client |
| `src/photon/createPhotonAddressSearch.ts` | Photon als `AddressSearch` (ohne Debounce, das macht die UI) | Apps (Adressfeld) |
| `src/photon/buildSuggestRequest.ts` | `/api?q=…&lang=de&limit=5&lat&lon` | `createPhotonAddressSearch.ts` |
| `src/photon/mapSuggestions.ts` | GeoJSON-Treffer in `AddressSuggestion` | `createPhotonAddressSearch.ts` |
| `src/photon/photonTypes.ts` | Photon-Antworttypen (`AddressSuggestion` liegt in domain) | alle Dateien in `photon/` |
| `src/photon/fixtures/search.json` | Beispielantwort für Tests | Tests |

| `src/address-format/formatGermanAddress.ts` | Label "Name, Straße Nr, PLZ Ort" (für jeden Geocoder) | `photon/mapSuggestions.ts`, `geoapify/mapGeoapifySuggestions.ts` |
| `src/provider/routeProvider.ts` | Schnittstelle `RouteProvider` (Route inkl. Tempolimits) | Apps, navigation-core, alle Route-Provider |
| `src/provider/travelMatrixProvider.ts` | Schnittstelle `TravelMatrixProvider` (Zeiten/Strecken zwischen Punkten) | Apps (Tourplanung), Matrix-Provider |
| `src/valhalla/createValhallaRouteProvider.ts` | Valhalla als `RouteProvider`: `fetchRoute` + `fetchSpeedLimits` pro Leg | Apps (später, selbst gehostet) |
| `src/geoapify/geoapifyOptions.ts` | `{ apiKey, baseUrl?, fetch? }` und Umwandlung in `ClientOptions` | alle Dateien in `geoapify/` |
| `src/geoapify/createGeoapifyRouteProvider.ts` | Geoapify `/v1/routing` als `RouteProvider` (eine Anfrage: Route, Ansagen, Tempolimits) | Apps (Testphase) |
| `src/geoapify/buildGeoapifyRouteRequest.ts` | Query: waypoints `lonlat:`, mode=drive, lang=de, details, format=json | `createGeoapifyRouteProvider.ts` |
| `src/geoapify/mapGeoapifyRouteResponse.ts` | Antwort in domain-`Route` (Legs, Manöver, Tempolimits) | `createGeoapifyRouteProvider.ts` |
| `src/geoapify/mapGeoapifyManeuverType.ts` | Geoapify-Anweisungstyp ("Right", "Roundabout", ...) in `ManeuverKind` | `mapGeoapifyRouteResponse.ts` |
| `src/geoapify/mapGeoapifySpeedLimits.ts` | Schritte in `SpeedLimitSpan[]` (gleiche Nachbarn zusammengefasst) | `mapGeoapifyRouteResponse.ts` |
| `src/geoapify/createGeoapifyMatrixProvider.ts` | Geoapify `/v1/routematrix` als `TravelMatrixProvider`. Gleiche Punkte (5 Nachkommastellen) zählen einmal, Zellen aus dem optionalen `cache` werden nicht angefragt, der Rest geht in Blöcken mit höchstens 1000 Zellen (Geoapify-Grenze, Quellen × Ziele) raus und wird zusammengesetzt. Credits je Block: max(Quellen, Ziele) × min(Quellen, Ziele, 10) | Gateway |
| `src/matrix/planMatrixBlocks.ts` | Fehlende Zellen in Rechtecke ≤ 1000 Zellen; ein neuer Punkt kostet nur seine Zeile und Spalte | `createGeoapifyMatrixProvider.ts` |
| `src/matrix/matrixCellCache.ts` | Schnittstelle des Zellen-Caches (LRU im Gateway) | Gateway |
| `src/geoapify/buildGeoapifyMatrixRequest.ts` | Matrix-Body: Quellen und Ziele, `[lon, lat]` | `createGeoapifyMatrixProvider.ts` |
| `src/geoapify/mapGeoapifyMatrixResponse.ts` | `sources_to_targets` in `durationsS`/`distancesM` | `createGeoapifyMatrixProvider.ts` |
| `src/geoapify/fixtures/routing.json`, `routematrix.json` | Beispielantworten für Tests | Tests |
| `src/geoapify/createGeoapifyAddressSearch.ts` | Geoapify als `AddressSearch` (`{ apiKey, baseUrl?, fetch? }`) | Apps (Adressfeld) |
| `src/geoapify/buildGeoapifySuggestRequest.ts` | `/v1/geocode/autocomplete?text&lang=de&filter=countrycode:de&bias=proximity:lon,lat&limit=5&format=json&apiKey` | `createGeoapifyAddressSearch.ts` |
| `src/geoapify/mapGeoapifySuggestions.ts` | Treffer in `AddressSuggestion` mit deutschem Label | `createGeoapifyAddressSearch.ts` |
| `src/geoapify/geoapifyTypes.ts` | Typen der Geoapify-Antwort (nur gelesene Felder) | alle Dateien in `geoapify/` |
| `src/geoapify/fixtures/autocomplete.json` | Beispielantwort (Köln-Porz) für Tests | Tests |

## Gut zu wissen
- Tempolimits liefert `/route` nicht. Darum separat: `fetchSpeedLimits(options, leg)`; die Indizes passen zu `leg.shape`.
- VROOM-Job-Ids sind Zahlen; wir nehmen den Index in der Stopp-Liste und mappen zurück auf Stopp-Ids.
- "Aktuellen Stopp festhalten": der Stopp steht vorn, VROOM rechnet den Rest ab dessen Position.

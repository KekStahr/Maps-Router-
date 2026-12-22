# Maps-Router: Firmen-Navi für unsere Techniker

Eigene Navi-App im Stil von Google Maps / Apple Karten, nur für unseren Betrieb.
Techniker fahren damit ihre Touren, die Verwaltung plant und sieht alle Fahrzeuge live.
Mehrere Firmen können die App nutzen, ohne voneinander zu wissen.

## Wo finde ich was?

| Ordner | Was steckt drin |
|---|---|
| `apps/techniker-app/` | Handy-App für die Techniker (Navigation, Stopps, Blitzer, Feierabend) |
| `apps/verwaltung-web/` | Web-Oberfläche fürs Büro (Touren planen, alle Autos sehen) |
| `packages/domain/` | Die Fachbegriffe als Code: Techniker, Stopp, Tour, Rolle. Keine Technik. |
| `packages/navigation-core/` | Das Navi-Gehirn: Wo bin ich auf der Route, wann kommt die Ansage, falsch abgebogen? |
| `packages/routing-client/` | Spricht mit den Routing-Servern (Route, Reihenfolge, Adresssuche) |
| `packages/backend-client/` | Gemeinsamer Zugriff der Apps auf Gateway und Datenbank |
| `packages/tour-lifecycle/` | Ablauf des Arbeitstags: geplant, unterwegs, beim Kunden, Feierabend |
| `packages/tour-optimizer/` | Beste Reihenfolge der Stopps berechnen (offene Tour ab Techniker-Position) |
| `packages/design-tokens/` | Farben, Schriften, Abstände, gleich in App und Web |
| `backend/gateway/` | Einziger öffentlicher Eingang: prüft Login, ruft Routing/Adresssuche auf, hält API-Schlüssel geheim |
| `backend/supabase/` | Datenbank, Logins, Rechte, Live-Positionen |
| `infra/` | Unsere eigenen Server: Routing, Optimierung, Adresssuche, Kartenkacheln |
| `assets/` | Sounds (Blitzer-Warnton) und Logo |
| `docs/` | Architektur, Plan, Recherche |

Mehr Details: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) · Plan: [docs/PLAN.md](docs/PLAN.md)

Jeder Ordner hat eine eigene kurze `README.md`: was drin ist und womit er verbunden ist.

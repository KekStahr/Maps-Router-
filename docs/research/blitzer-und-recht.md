# Recherche: Blitzer, Tempolimits, Recht

**Daten:** OpenStreetMap `highway=speed_camera` (feste Blitzer, mit Richtung/Tempo). Lizenz ODbL: Quellenangabe nötig; rein interne Nutzung ist unproblematisch. Teilweise offene Städte-Daten (z. B. NRW). Blitzer.de/SCDB sind fremde Datenbanken: nicht abgreifen.

**Tempolimits:** Valhalla liefert `speed_limit` aus OSM. Nur ca. 1/3 der Straßen in DE haben ein Schild eingetragen, sonst gelten Standardwerte (innerorts 50, außerorts 100). Anzeige daher als „ca.“, wenn geschätzt.

**Recht (keine Rechtsberatung):**
- §23 Abs. 1c StVO: Blitzerwarnung beim Fahren verboten. 75 € + 1 Punkt für den Fahrer.
- Auch per Beifahrer nicht sicher: OLG Karlsruhe (2023) hat den Fahrer bestraft, weil der Beifahrer die App laufen hatte.
- Als Firma, die die App ausgibt, tragen wir ein Risiko mit.
- **Vorschlag:** Feature bauen, aber standardmäßig AUS. Einschalten nur bewusst, mit Hinweis. Rechtlich kurz prüfen lassen, bevor es live geht.

Quellen: adac.de/verkehr/recht/verkehrsvorschriften-deutschland/radarwarner · wiki.openstreetmap.org/wiki/Tag:highway=speed_camera · valhalla.github.io/valhalla/concepts/speeds/

# Recht: was die App tut und was vor dem Start fehlt
Recherche vom 21.12.2026, keine Rechtsberatung. Vor dem Verkauf muss ein Anwalt für IT-Recht und Datenschutz drüberschauen.

## Größtes Risiko: Ortung der Mitarbeiter
- Das VG Lüneburg (19.03.2019, 4 A 12/19) hat Dauer-Ortung von Firmenwagen verboten, auch mit dem Argument Tourenplanung.
  Dort: 150 Tage gespeichert, nicht abschaltbar, auch in der Freizeit.
- Die bayerische Aufsicht (Tätigkeitsbericht 2025): berechtigtes Interesse und Abwägung nötig, Einwilligung trägt meist nicht,
  Datenschutz-Folgenabschätzung (DSFA) ist Pflicht, Mitarbeiter vorher informieren, Betriebsrat bestimmt mit.
- Unser Aufbau ist deutlich sparsamer, ein Restrisiko bleibt. Offen: Pause-Knopf für Pausen und private Fahrten.

## In der Datenbank eingebaut
- Position nur während der Tour, nur die aktuelle, kein Fahrtverlauf, Heimweg nie.
- Erst nach bestätigtem Standort-Hinweis (`profiles.location_notice_at`). Das ist Kenntnisnahme, keine Einwilligung.
- Meldungen und Ankunftszeiten nach höchstens 30 Tagen gelöscht (`…1300_retention.sql`).
- Firmen strikt getrennt.

## Vor dem Einsatz in der eigenen Firma
- [ ] Schriftliches OK der Geschäftsführung, DSFA, Information der Mitarbeiter, Betriebsrat (falls vorhanden)
- [ ] Schriftlich klären, wem die Software gehört (§ 69b UrhG: im Job entwickelt = Rechte beim Arbeitgeber)

## Vor dem Verkauf an andere Firmen
- [ ] Vertrag zur Auftragsverarbeitung (Art. 28 DSGVO) mit jeder Firma, dazu mit Supabase, Render und Geoapify
- [ ] Nutzungsvertrag mit Haftungsgrenze. Vorsatz und grobe Fahrlässigkeit lassen sich per AGB nicht ausschließen.
- [ ] Rechtsform (z. B. GmbH/UG) und IT-Haftpflicht mit Anwalt, Steuerberater und Versicherung klären
- [ ] Impressum und Datenschutztext vom Anwalt
- [ ] Cyber Resilience Act: prüfen, ob die App darunter fällt (Meldepflicht seit 11.09.2026)
- [ ] Geoapify: Gratis-Plan kommerziell erlaubt laut Preisseite, AGB klingen enger. Schriftlich bestätigen lassen.
- [ ] Sicherheitstest mit mehreren Agenten, wenn die App steht (auf Reşos Go)

## Blitzer
Warnfunktion während der Fahrt ist verboten (§ 23 Abs. 1c StVO). Phase 2, standardmäßig aus, mit Hinweis beim Einschalten.

Quellen: [VG Lüneburg](https://www.dr-datenschutz.de/vg-lueneburg-teilurteil-gps-ortung-von-firmenfahrzeugen-unzulaessig/) ·
[BayLDA](https://www.dr-datenschutz.de/baylda-zu-gps-tracking-in-firmenfahrzeugen/) ·
[§ 23 StVO](https://www.gesetze-im-internet.de/stvo_2013/__23.html) ·
[§ 69b UrhG](https://www.gesetze-im-internet.de/urhg/__69b.html) ·
[Haftung in AGB](https://www.it-recht-kanzlei.de/agb-haftungsausschluss-haftungsbegrenzung-wirksam.html) ·
[CRA](https://www.ihk-nuernberg.de/meldungen/details/cyber-resilience-act-cra-meldepflichten-ab-11-september-2026) ·
[Geoapify](https://www.geoapify.com/pricing)

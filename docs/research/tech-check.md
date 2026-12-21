# Technik-Check (Stand Dez 2026)
- MapLibre React Native v11.5, Expo-Plugin vorhanden (braucht eigenen Dev-Build, kein Expo Go).
- Valhalla: deutsche Ansagen (`language=de-DE`), Vorab-Ansagen („In 100 Metern…“) eingebaut. Tempolimit pro Abschnitt: in Phase 0 testen, ggf. per Zusatzabfrage.
- VROOM: Start beim Techniker, Ende offen → genau unser Fall. Rechnet direkt mit Valhalla.
- Photon: Adresssuche beim Tippen, Deutschland-Daten, Apache-2.0.
- Supabase: Realtime + Rechte in der DB. Gratis-Stufe pausiert nach 1 Woche ohne Nutzung → Pro (~25 $/Monat) oder selbst hosten.
- Ferrostar (fertiges Open-Source-Navi-SDK): React-Native-Anbindung unklar → wir bauen das Navi-Gehirn selbst (`packages/navigation-core`), klein und testbar.

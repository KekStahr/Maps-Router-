/** Leitstand der Verwaltung: dunkle Glasflächen über der Karte. Die Techniker-App nutzt diese Werte nicht. */
export const dispatchColors = {
  /** Grundton, auch hinter Anmeldung und Karte beim Laden. */
  ink: "#0E1A2B",
  /** Glasfläche der Panels, immer mit Weichzeichner dahinter. */
  glass: "rgba(14, 26, 43, 0.82)",
  /** Leicht angehobene Fläche auf dem Glas: Felder, Zeilen unter dem Zeiger. */
  raised: "rgba(147, 166, 191, 0.12)",
  /** Linien und Ränder auf dem Glas. */
  line: "rgba(147, 166, 191, 0.24)",
  text: "#EAF0F7",
  muted: "#93A6BF",
  /** Monteur-Türkis: fährt, live. */
  live: "#1FC2AE",
  /** Dunkle Schrift auf Türkis. */
  onLive: "#06231F",
  /** Bernstein: wartet, beim Kunden, Warnung. */
  wait: "#F5A524",
  /** Rot: verspätet, Fehler. */
  late: "#EF5466",
  /** Position nicht aktuell oder aus. */
  idle: "#6F8199",
} as const;

/** Schrift der Verwaltung: Manrope als eigene Datei aus dem Paket, nichts von fremden Servern. */
export const dispatchFont = {
  family: '"Manrope Variable", system-ui, -apple-system, "Segoe UI", sans-serif',
  /** Uhrzeiten und Zähler: gleich breite Ziffern, damit nichts springt. */
  numeric: "tabular-nums",
} as const;

/** Größen der schwebenden Leisten in px. */
export const dispatchSizes = { dock: 348, sheet: 600, margin: 12 } as const;

/** Aussehen der Route auf der Karte, gleich in App und Web. Breiten in px. */
export const routeStyle = {
  /** Aktueller Abschnitt: dick blau mit dunkler Kontur. */
  current: { color: "#1F6FEB", width: 9, opacity: 1 },
  currentCasing: { color: "#0B3A8F", width: 13, opacity: 1 },
  /** Nächster Abschnitt: hellblau und blass. */
  upcoming: { color: "#7DB3FF", width: 6, opacity: 0.4 },
} as const;

const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/str\.(?=\s|$)/g, "strasse")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/**
 * Unsicher: kein Treffer, oder der erste Vorschlag passt schlecht zur Eingabe.
 * Schlecht = eine Zahl der Eingabe (Hausnummer, PLZ) fehlt, oder weniger als 60 % ihrer Wörter kommen vor.
 */
export function isUncertain(input: string, firstLabel: string | undefined): boolean {
  if (!firstLabel) return true;
  const label = normalize(firstLabel);
  const words = normalize(input).split(" ").filter((w) => w.length >= 2 || /\d/.test(w));
  if (words.length === 0) return true;
  const labelWords = new Set(label.split(" "));
  // Zusammengeschriebene Straßen ("Hauptstr" im Vorschlag "Hauptstrasse") zählen auch.
  const found = (w: string) => labelWords.has(w) || (!/^\d+$/.test(w) && label.includes(w));
  if (words.some((w) => /^\d+[a-z]?$/.test(w) && !labelWords.has(w))) return true;
  return words.filter(found).length / words.length < 0.6;
}

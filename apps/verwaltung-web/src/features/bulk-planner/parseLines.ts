/** Eine Zeile aus dem Adressfeld. Termin als "HH:MM"; `from` = `to` heißt fester Termin. */
export interface ParsedLine {
  readonly text: string;
  readonly name?: string;
  readonly address: string;
  readonly minutes?: number;
  readonly from?: string;
  readonly to?: string;
}

export const MAX_LINES = 60;

const TIME = /^([01]?\d|2[0-3])[:.]([0-5]\d)$/;
const time = (s: string): string | undefined => {
  const m = TIME.exec(s.trim());
  return m ? `${m[1]!.padStart(2, "0")}:${m[2]}` : undefined;
};

/** "10:00-12:00", "10:00 bis 12:00" oder "10:00" (fester Termin). */
function parseWindow(text: string): { from?: string; to?: string } {
  const [a = "", b] = text.split(/\s*(?:-|–|bis)\s*/);
  const from = time(a);
  if (!from) return {};
  const to = b === undefined ? from : time(b);
  return to && to >= from ? { from, to } : {};
}

/**
 * Eine Adresse pro Zeile. Optional "Name; Adresse; Dauer; Termin von-bis".
 * Leere Zeilen fallen weg, mehr als 60 Zeilen werden abgeschnitten (`dropped` zählt sie).
 */
export function parseLines(input: string): { lines: ParsedLine[]; dropped: number } {
  const all = input
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const lines = all.slice(0, MAX_LINES).map((text): ParsedLine => {
    const parts = text.split(";").map((p) => p.trim());
    if (parts.length === 1) return { text, address: text };
    const [name, address = "", minutes = "", window = ""] = parts;
    const n = Number.parseInt(minutes, 10);
    return {
      text,
      ...(name && { name }),
      address: address || name!,
      ...(Number.isInteger(n) && n >= 5 && n <= 480 && { minutes: n }),
      ...parseWindow(window),
    };
  });
  return { lines, dropped: all.length - lines.length };
}

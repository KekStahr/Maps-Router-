/** `tel:`-Adresse aus einer Telefonnummer wie "+49 (0)221 123-45"; `undefined`, wenn keine Ziffern da sind. */
export function telUrl(phone: string | null | undefined): string | undefined {
  if (!phone) return undefined;
  const plus = phone.trim().startsWith("+") ? "+" : "";
  const digits = phone.replace(/\D/g, "");
  return digits ? `tel:${plus}${digits}` : undefined;
}

export const MAX_NOTE_LENGTH = 500;

/** Freiwillige Notiz zum Erledigen: leer wird zu `undefined`. */
export function cleanNote(text: string): string | undefined {
  const note = text.trim().slice(0, MAX_NOTE_LENGTH);
  return note === "" ? undefined : note;
}

const DEVICE_LABELS: Readonly<Record<string, string>> = {
  waschmaschine: "Waschmaschine",
  spuelmaschine: "Spülmaschine",
  kuehlschrank: "Kühlschrank",
  trockner: "Trockner",
  herd: "Herd",
  sonstiges: "Sonstiges Gerät",
};

export function deviceLabel(device: string | undefined): string | undefined {
  return device ? (DEVICE_LABELS[device] ?? device) : undefined;
}

/** Uhrzeit "10:42" in der Zeitzone des Handys. */
export const hhmm = (iso: string): string => {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

/** Termin beim Kunden: "14:00–16:00 Uhr", "ab 14:00 Uhr", "bis 16:00 Uhr"; `undefined` ohne Termin. */
export function formatWindow(from: string | undefined, to: string | undefined): string | undefined {
  if (from && to) return `${hhmm(from)}–${hhmm(to)} Uhr`;
  if (from) return `ab ${hhmm(from)} Uhr`;
  if (to) return `bis ${hhmm(to)} Uhr`;
  return undefined;
}

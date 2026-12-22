/** Platzhalter, bis die Firma ihre Texte liefert. */
export const LEGAL_NOTES = {
  impressum: {
    label: "Impressum",
    body: "Platzhalter: Hier stehen Name, Anschrift und Kontakt der Firma. Der Text wird vor dem Start ergänzt.",
  },
  datenschutz: {
    label: "Datenschutz",
    body: "Platzhalter: Hier steht die Datenschutzerklärung. Die Seite lädt keine fremden Schriften und keine fremden Skripte. Kartenbilder kommen von OpenFreeMap.",
  },
} as const;

export type LegalNoteId = keyof typeof LEGAL_NOTES;

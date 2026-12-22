import { useState } from "react";
import { LEGAL_NOTES, type LegalNoteId } from "./legalTexts";
import "./legal.css";

/** Impressum und Datenschutz (Platzhalter) als kleine Knöpfe, die ihren Text aufklappen. Nur auf der Anmeldeseite; in der App stehen sie im "i" der Karte. */
export function LegalFooter() {
  const [open, setOpen] = useState<LegalNoteId>();
  const toggle = (id: LegalNoteId) => setOpen((o) => (o === id ? undefined : id));
  return (
    <footer className="legal">
      <div className="legal-links">
        {(Object.keys(LEGAL_NOTES) as LegalNoteId[]).map((id) => (
          <button key={id} type="button" aria-expanded={open === id} aria-controls="legal-text" onClick={() => toggle(id)}>
            {LEGAL_NOTES[id].label}
          </button>
        ))}
      </div>
      <div id="legal-text" className="legal-text" hidden={open === undefined}>
        {open && <p>{LEGAL_NOTES[open].body}</p>}
      </div>
    </footer>
  );
}

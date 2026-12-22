import type { IControl } from "maplibre-gl";
import { LEGAL_NOTES, type LegalNoteId } from "../features/legal/legalTexts";

const LINK = (href: string, text: string) => `<a href="${href}" target="_blank" rel="noreferrer">${text}</a>`;

/**
 * Ersetzt die kleine Quellenangabe der Karte: ein "i" unten rechts, das EIN Fenster öffnet mit
 * Kartenquellen, "Powered by Geoapify" (Lizenzbedingung), Impressum und Datenschutz.
 * Tastatur: Enter/Leertaste öffnet, Escape schließt und gibt den Fokus zurück. Das "i" ist immer da.
 */
export class InfoControl implements IControl {
  private root?: HTMLDivElement;
  private cleanup?: () => void;

  onAdd(): HTMLElement {
    const root = document.createElement("div");
    root.className = "maplibregl-ctrl map-info";
    root.innerHTML = `
      <div class="map-info-pop" id="map-info-pop" role="dialog" aria-label="Quellen und Rechtliches" hidden>
        <p>Karte: ${LINK("https://openfreemap.org", "OpenFreeMap")}, ${LINK("https://openmaptiles.org", "© OpenMapTiles")}.
          Daten von ${LINK("https://www.openstreetmap.org/copyright", "© OpenStreetMap-Mitwirkenden")}.</p>
        <p>Powered by ${LINK("https://www.geoapify.com", "Geoapify")}</p>
        <div class="map-info-links">
          ${(Object.keys(LEGAL_NOTES) as LegalNoteId[]).map((id) => `<button type="button" data-note="${id}" aria-expanded="false" aria-controls="map-info-note">${LEGAL_NOTES[id].label}</button>`).join("")}
        </div>
        <p id="map-info-note" class="map-info-note" hidden></p>
      </div>
      <button type="button" class="map-info-button" aria-expanded="false" aria-controls="map-info-pop" aria-haspopup="dialog" aria-label="Quellen und Rechtliches" title="Quellen und Rechtliches">i</button>`;
    this.root = root;

    const button = root.querySelector<HTMLButtonElement>(".map-info-button")!;
    const pop = root.querySelector<HTMLElement>(".map-info-pop")!;
    const note = root.querySelector<HTMLElement>(".map-info-note")!;
    const noteButtons = [...root.querySelectorAll<HTMLButtonElement>("[data-note]")];

    const showNote = (id: LegalNoteId | undefined) => {
      note.hidden = id === undefined;
      note.textContent = id ? LEGAL_NOTES[id].body : "";
      for (const b of noteButtons) b.setAttribute("aria-expanded", String(b.dataset.note === id));
    };
    const setOpen = (open: boolean, returnFocus = false) => {
      pop.hidden = !open;
      button.setAttribute("aria-expanded", String(open));
      if (!open) showNote(undefined);
      if (!open && returnFocus) button.focus({ preventScroll: true });
    };

    button.addEventListener("click", () => setOpen(Boolean(pop.hidden)));
    for (const b of noteButtons) {
      b.addEventListener("click", () => showNote(b.getAttribute("aria-expanded") === "true" ? undefined : (b.dataset.note as LegalNoteId)));
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !pop.hidden) {
        e.preventDefault();
        setOpen(false, true);
      }
    };
    const onDown = (e: PointerEvent) => {
      if (!pop.hidden && !root.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    this.cleanup = () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
    return root;
  }

  onRemove(): void {
    this.cleanup?.();
    this.root?.remove();
  }
}

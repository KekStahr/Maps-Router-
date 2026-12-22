import { useRef, type KeyboardEvent, type PointerEventHandler, type ReactNode } from "react";
import { useFocusTrap } from "./useFocusTrap";
import "./sheet.css";

export type SheetTab = "plan" | "bulk" | "invite" | "hours" | "settings";

export const TABS: readonly { readonly id: SheetTab; readonly label: string }[] = [
  { id: "plan", label: "Route planen" },
  { id: "bulk", label: "Kunden verteilen" },
  { id: "invite", label: "Mitarbeiter einladen" },
  { id: "hours", label: "Arbeitszeiten" },
  { id: "settings", label: "Einstellungen" },
];

interface Props {
  readonly open: boolean;
  readonly tab: SheetTab;
  readonly onTab: (tab: SheetTab) => void;
  readonly onClose: () => void;
  /** Maus im Menü: hält es offen, solange sie darin bleibt (siehe shell/useHoverMenu). */
  readonly onPointerEnter: PointerEventHandler;
  readonly onPointerLeave: PointerEventHandler;
  /** Klick oder Taste im Menü: danach schließt Mausverlassen es nicht mehr, bis der Zeiger wieder drin war. */
  readonly onInteract: () => void;
  readonly children: ReactNode;
}

/** Fährt von unten ins Bild. Bleibt im Dokument, damit das Gleiten auch beim Schließen läuft. */
export function Sheet({ open, tab, onTab, onClose, onPointerEnter, onPointerLeave, onInteract, children }: Props) {
  const box = useRef<HTMLDivElement>(null);
  useFocusTrap(box, open, onClose, "sheet-toggle");

  function onTabKey(e: KeyboardEvent, index: number) {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = TABS[(index + step + TABS.length) % TABS.length]!;
    onTab(next.id);
    requestAnimationFrame(() => document.getElementById(`tab-${next.id}`)?.focus());
  }

  return (
    <div
      ref={box}
      id="sheet"
      className="sheet"
      role="dialog"
      aria-label="Menü"
      data-open={open}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onPointerDown={onInteract}
      onKeyDown={onInteract}
      // Geschlossen ist das Menü weder bedienbar noch für Vorlesegeräte da.
      inert={!open}
    >
      <div className="sheet-grip" aria-hidden="true" />
      <div className="sheet-tabs" role="tablist" aria-label="Bereiche">
        {TABS.map((t, i) => (
          <button
            key={t.id}
            id={`tab-${t.id}`}
            type="button"
            role="tab"
            aria-selected={t.id === tab}
            aria-controls="sheet-panel"
            tabIndex={t.id === tab ? 0 : -1}
            onClick={() => onTab(t.id)}
            onKeyDown={(e) => onTabKey(e, i)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div id="sheet-panel" className="sheet-panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {open && children}
      </div>
    </div>
  );
}

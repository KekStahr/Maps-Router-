import { useEffect, useRef, type PointerEvent } from "react";

const CLOSE_DELAY_MS = 300;

/** Steht der Cursor gerade in einem Eingabefeld des Menüs? Dann bleibt es offen, bis Escape kommt. */
function typingInSheet(): boolean {
  const el = document.activeElement;
  return Boolean(el?.closest("#sheet") && el.matches("input, textarea, select"));
}

/**
 * Menü per Maus: Darüberfahren öffnet, Verlassen von Feld UND Menü schließt nach kurzer Pause (kein Flackern).
 * Nur für die Maus; Touch und Tastatur laufen über den Klick.
 */
export function useHoverMenu(open: boolean, onOpen: () => void, onClose: () => void) {
  const timer = useRef<number>(undefined);
  const cancel = () => window.clearTimeout(timer.current);
  useEffect(() => cancel, []);

  return {
    onPointerEnter(e: PointerEvent) {
      if (e.pointerType !== "mouse") return;
      cancel();
      if (!open) onOpen();
    },
    onPointerLeave(e: PointerEvent) {
      if (e.pointerType !== "mouse") return;
      cancel();
      timer.current = window.setTimeout(() => {
        if (!typingInSheet()) onClose();
      }, CLOSE_DELAY_MS);
    },
  };
}

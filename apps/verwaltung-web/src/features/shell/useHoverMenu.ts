import { useEffect, useRef, type PointerEvent } from "react";
import { HOVER_START, hoverStep, type HoverEvent } from "./hoverState";

const CLOSE_DELAY_MS = 300;

/** Steht der Cursor gerade in einem Eingabefeld des Menüs? Dann bleibt es offen, bis Escape kommt. */
function typingInSheet(): boolean {
  const el = document.activeElement;
  return Boolean(el?.closest("#sheet") && el.matches("input, textarea, select"));
}

/**
 * Menü per Maus: Darüberfahren öffnet, Verlassen von Feld UND Menü schließt nach kurzer Pause (kein Flackern),
 * außer nach einem Klick im Menü (siehe hoverState). Nur für die Maus; Touch und Tastatur laufen über den Klick.
 * `onInteract` gehört ans Menü selbst (Klick, Taste), nicht ans Profilfeld.
 */
export function useHoverMenu(open: boolean, onOpen: () => void, onClose: () => void) {
  const timer = useRef<number>(undefined);
  const state = useRef(HOVER_START);
  const cancel = () => window.clearTimeout(timer.current);
  useEffect(() => cancel, []);
  // Ein geschlossenes Menü startet wieder ohne Festhalten.
  useEffect(() => {
    if (!open) state.current = HOVER_START;
  }, [open]);

  // Klick neben Menü und Profilfeld schließt immer.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: globalThis.PointerEvent) => {
      if (!(e.target as Element | null)?.closest("#sheet, .profile-bar")) onClose();
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open, onClose]);

  function step(event: HoverEvent) {
    const result = hoverStep(state.current, event);
    state.current = result.state;
    if (result.action === "cancel-close") cancel();
    if (result.action === "schedule-close") {
      cancel();
      timer.current = window.setTimeout(() => {
        if (!typingInSheet()) onClose();
      }, CLOSE_DELAY_MS);
    }
  }

  return {
    onPointerEnter(e: PointerEvent) {
      if (e.pointerType !== "mouse") return;
      step("enter");
      if (!open) onOpen();
    },
    onPointerLeave(e: PointerEvent) {
      if (e.pointerType !== "mouse") return;
      step("leave");
    },
    onInteract() {
      step("interact");
    },
  };
}

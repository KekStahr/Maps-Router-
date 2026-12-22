import { useEffect, type RefObject } from "react";

const FOCUSABLE = 'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

/**
 * Hält den Fokus im Menü, schließt mit Escape und gibt den Fokus an `returnTo` zurück.
 * Läuft nur, solange `active` gilt.
 */
export function useFocusTrap(box: RefObject<HTMLElement | null>, active: boolean, onClose: () => void, returnTo: string) {
  useEffect(() => {
    const el = box.current;
    if (!active || !el) return;
    // Erst nach dem Einblenden fokussieren, sonst springt der Browser beim Gleiten.
    el.querySelector<HTMLElement>("[role=tab][aria-selected=true]")?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        // Ein offenes Adress-Dropdown schließt zuerst sich selbst.
        if (e.defaultPrevented) return;
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab") return;
      const items = [...el.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((n) => n.offsetParent !== null);
      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && (document.activeElement === first || !el.contains(document.activeElement))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !el.contains(document.activeElement))) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.getElementById(returnTo)?.focus({ preventScroll: true });
    };
  }, [active, box, onClose, returnTo]);
}

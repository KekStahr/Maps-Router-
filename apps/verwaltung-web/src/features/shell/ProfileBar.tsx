import type { MouseEvent, PointerEventHandler } from "react";

interface Props {
  readonly company: string | undefined;
  readonly userName: string;
  readonly sheetOpen: boolean;
  /** Klick, Tippen, Enter oder Leertaste. `fromMouse`: die Maus hat das Menü beim Darüberfahren schon geöffnet. */
  readonly onActivate: (fromMouse: boolean) => void;
  readonly onPointerEnter: PointerEventHandler;
  readonly onPointerLeave: PointerEventHandler;
}

/** "Anna Meier" wird "AM", ein einzelner Name "A". */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const letters = words.length > 1 ? [words[0]!, words[words.length - 1]!] : words;
  return letters.map((w) => [...w][0]!.toUpperCase()).join("") || "?";
}

/** Unten links wie bei Discord: Kürzel, Firma und Name. Das ganze Feld öffnet das Menü (Hover, Klick, Tastatur). */
export function ProfileBar({ company, userName, sheetOpen, onActivate, onPointerEnter, onPointerLeave }: Props) {
  // Ein Mausklick ist ein PointerEvent mit pointerType "mouse"; Enter und Leertaste liefern "".
  const click = (e: MouseEvent) => onActivate((e.nativeEvent as PointerEvent).pointerType === "mouse");
  return (
    <div className="profile-bar" onPointerEnter={onPointerEnter} onPointerLeave={onPointerLeave}>
      <button
        type="button"
        className="profile-button"
        id="sheet-toggle"
        aria-haspopup="dialog"
        aria-expanded={sheetOpen}
        aria-controls="sheet"
        aria-label={`${company ?? "Verwaltung"}, ${userName}. Menü ${sheetOpen ? "schließen" : "öffnen"}`}
        onClick={click}
      >
        <span className="avatar" aria-hidden="true">{initials(userName)}</span>
        <span className="profile-text" aria-hidden="true">
          <strong>{company ?? "Verwaltung"}</strong>
          <span>{userName}</span>
        </span>
        <svg className="profile-chevron" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="m6 15 6-6 6 6" />
        </svg>
      </button>
    </div>
  );
}

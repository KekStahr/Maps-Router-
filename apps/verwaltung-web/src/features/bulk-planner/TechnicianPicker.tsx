import { useEffect, useRef, useState } from "react";
import type { Technician } from "../../data/rows";
import { matches, toggle, toggleAll } from "./selection";

interface Props {
  readonly technicians: readonly Technician[];
  readonly selected: ReadonlySet<string>;
  readonly onChange: (selected: ReadonlySet<string>) => void;
  readonly colorOf: (id: string) => string;
}

/** Knopf oben rechts im Adressfeld: wer bekommt die Kunden? Anfangs alle. */
export function TechnicianPicker({ technicians, selected, onChange, colorOf }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const all = technicians.length > 0 && technicians.every((t) => selected.has(t.id));
  const some = !all && technicians.some((t) => selected.has(t.id));
  const allBox = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (allBox.current) allBox.current.indeterminate = some;
  }, [some, open]);
  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  const shown = technicians.filter((t) => matches(t.display_name, query));
  return (
    <div className="bulk-picker" ref={box} onKeyDown={(e) => e.key === "Escape" && (e.stopPropagation(), setOpen(false))}>
      <button
        type="button"
        className="icon-btn bulk-picker-button"
        aria-expanded={open}
        aria-label={`Techniker wählen, ${selected.size} von ${technicians.length} gewählt`}
        title="Techniker wählen"
        onClick={() => setOpen((o) => !o)}
      >
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <circle cx="9" cy="8" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <path d="M3 19c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="16.5" cy="9" r="2.6" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <path d="M16 14c2.8 0 5 1.8 5 4.6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        <span className="bulk-picker-count num">{selected.size}</span>
      </button>
      {open && (
        <div className="bulk-picker-pop" role="group" aria-label="Techniker für diese Verteilung">
          <div className="bulk-picker-head">
            <label className="check">
              <input ref={allBox} type="checkbox" checked={all} onChange={() => onChange(toggleAll(selected, technicians))} />
              Alle auswählen
            </label>
            <input type="search" placeholder="Techniker suchen" aria-label="Techniker suchen" value={query} autoFocus onChange={(e) => setQuery(e.target.value)} />
          </div>
          <ul className="plain-list bulk-picker-list">
            {shown.map((t) => (
              <li key={t.id}>
                <label className="check">
                  <input type="checkbox" checked={selected.has(t.id)} onChange={() => onChange(toggle(selected, t.id))} />
                  <span className="tour-dot" style={{ background: colorOf(t.id) }} aria-hidden="true" />
                  {t.display_name}
                </label>
              </li>
            ))}
            {shown.length === 0 && <li className="hint">Niemand gefunden.</li>}
          </ul>
        </div>
      )}
    </div>
  );
}

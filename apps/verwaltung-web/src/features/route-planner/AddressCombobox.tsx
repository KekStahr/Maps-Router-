import type { AddressSuggestion, LatLng } from "@maps/domain";
import { useEffect, useId, useState, type KeyboardEvent } from "react";
import { useServices } from "../../services/services";
import { useAddressBias } from "./AddressBias";
import { useAddressSuggestions } from "./useAddressSuggestions";

interface Props {
  readonly label: string;
  readonly near: LatLng | undefined;
  readonly onPick: (address: AddressSuggestion) => void;
  readonly disabled?: boolean;
  /** true: der gewählte Vorschlag bleibt im Feld stehen (eine einzelne Adresse). false: Feld leert sich (Liste von Stopps). */
  readonly keepLabel?: boolean;
  /** Bereits gespeicherte Adresse, die beim Öffnen im Feld steht. */
  readonly initial?: string;
}

/** Adressfeld mit Vorschlagsliste (ARIA-Combobox). Enter wählt den markierten Vorschlag. Ohne `near` zählt die Hauptadresse der Firma. */
export function AddressCombobox({ label, near, onPick, disabled = false, keepLabel = false, initial = "" }: Props) {
  const { gateway } = useServices();
  const [text, setText] = useState(initial);
  // Gewählter oder gespeicherter Text wird nicht noch einmal gesucht.
  const [settled, setSettled] = useState(initial);
  const bias = useAddressBias();
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const suggestions = useAddressSuggestions(gateway, text === settled ? "" : text, near ?? bias);
  const listId = useId();
  const { items } = suggestions;
  const upToDate = text !== settled && suggestions.forQuery === text.trim();
  const showList = open && items.length > 0;

  useEffect(() => setActive(0), [items]);

  function pick(address: AddressSuggestion) {
    onPick(address);
    setText(keepLabel ? address.label : "");
    setSettled(keepLabel ? address.label : "");
    setOpen(false);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((i) => Math.max(0, Math.min(i + step, items.length - 1)));
    } else if (event.key === "Escape" && open) {
      event.preventDefault();
      setOpen(false);
    } else if (event.key === "Enter") {
      event.preventDefault();
      // Nur Vorschläge zum aktuellen Text: ein älterer Vorschlag darf nie hinzugefügt werden.
      const choice = items[active];
      if (upToDate && choice) pick(choice);
    }
  }

  const hint = suggestions.error
    ? suggestions.error
    : suggestions.loading
      ? "Suche läuft."
      : upToDate && text.trim().length >= 3 && items.length === 0
        ? "Keine Adresse gefunden."
        : "";

  return (
    <div className="combobox">
      <label htmlFor={`${listId}-input`}>{label}</label>
      <input
        id={`${listId}-input`}
        data-address-input
        type="text"
        role="combobox"
        autoComplete="off"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={showList ? `${listId}-${active}` : undefined}
        placeholder="Straße, Hausnummer, Ort"
        value={text}
        disabled={disabled}
        onChange={(e) => {
          setText(e.target.value);
          setOpen(true);
        }}
        onKeyDown={onKeyDown}
        onBlur={() => setOpen(false)}
      />
      <ul id={listId} role="listbox" aria-label="Adressvorschläge" hidden={!showList}>
        {items.map((item, i) => (
          <li
            key={`${item.label}-${i}`}
            id={`${listId}-${i}`}
            role="option"
            aria-selected={i === active}
            // mouseDown verhindert, dass das Feld den Fokus verliert.
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => pick(item)}
          >
            {item.label}
          </li>
        ))}
      </ul>
      <p className={suggestions.error ? "error-text" : "hint"} role="status">
        {hint}
      </p>
    </div>
  );
}

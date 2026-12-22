import type { Entry } from "./geocodeLines";

interface Props {
  readonly entries: readonly Entry[];
  readonly onChoose: (id: string, choice: number | undefined) => void;
}

/** Unsichere Treffer: richtigen Vorschlag wählen oder die Zeile weglassen. */
export function AddressReview({ entries, onChoose }: Props) {
  const open = entries.filter((e) => e.uncertain);
  if (open.length === 0) return null;
  return (
    <section className="bulk-review" aria-labelledby="review-title">
      <h3 id="review-title" className="sheet-heading">Bitte prüfen ({open.length})</h3>
      <p className="hint">Bei diesen Zeilen passt der Treffer nicht sicher zur Eingabe. Wähle die richtige Adresse oder lass die Zeile weg.</p>
      <ul className="plain-list bulk-review-list">
        {open.map((e) => (
          <li key={e.id}>
            <label>
              {e.line.name ? `${e.line.name}: ${e.line.address}` : e.line.address}
              <select
                value={e.choice ?? ""}
                onChange={(ev) => onChoose(e.id, ev.target.value === "" ? undefined : Number(ev.target.value))}
              >
                <option value="">{e.suggestions?.length ? "Bitte wählen" : "Nichts gefunden, Zeile weglassen"}</option>
                {(e.suggestions ?? []).map((s, i) => (
                  <option key={`${s.label}-${i}`} value={i}>{s.label}</option>
                ))}
              </select>
            </label>
            {e.error && <p className="error-text">{e.error}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}

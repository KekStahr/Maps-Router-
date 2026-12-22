import { useEffect, useRef } from "react";
import type { Customer } from "./gatewayInput";
import { customerTitle, REASON_TEXT } from "./DayPreview";
import { dayName } from "./week";
import type { Moved } from "./weekPlan";

interface Props {
  readonly moved: readonly Moved[];
  readonly customers: ReadonlyMap<string, Customer>;
  readonly onJump: (day: string) => void;
  readonly onClose: () => void;
}

/** Nach dem Planen: was auf spätere Tage gerutscht ist, je Zieltag eine Gruppe. */
export function CarryDialog({ moved, customers, onJump, onClose }: Props) {
  const first = useRef<HTMLButtonElement>(null);
  useEffect(() => first.current?.focus(), []);
  const byDay = [...new Set(moved.map((m) => m.to))].sort().map((day) => ({ day, items: moved.filter((m) => m.to === day) }));
  return (
    <div className="bulk-dialog" role="dialog" aria-modal="true" aria-labelledby="carry-title" onKeyDown={(e) => e.key === "Escape" && (e.stopPropagation(), onClose())}>
      {byDay.map(({ day, items }, i) => (
        <section key={day} className="sheet-stack">
          <h3 id={i === 0 ? "carry-title" : undefined} className="sheet-heading">
            {items.length === 1 ? "1 Adresse wurde" : `${items.length} Adressen wurden`} auf {dayName(day)} verschoben
          </h3>
          <table className="bulk-table">
            <thead>
              <tr><th scope="col">Name</th><th scope="col">Adresse</th><th scope="col">Grund</th></tr>
            </thead>
            <tbody>
              {items.map((m) => {
                const c = customers.get(m.id);
                return (
                  <tr key={m.id}>
                    <td>{c?.name ?? "–"}</td>
                    <td>{c?.address.label ?? customerTitle(c)}</td>
                    <td>{REASON_TEXT[m.reason]} am {dayName(m.from)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div className="row-actions">
            <button ref={i === 0 ? first : undefined} type="button" className="btn small primary" onClick={() => onJump(day)}>
              Zu {dayName(day)} springen
            </button>
          </div>
        </section>
      ))}
      <div className="row-actions">
        <button type="button" className="btn small" onClick={onClose}>Schließen</button>
      </div>
    </div>
  );
}

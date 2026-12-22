import { formatTime } from "../../lib/formatTime";
import type { Customer } from "./gatewayInput";
import { dayName } from "./week";
import type { Leftover, PlanTour, Reason } from "./weekPlan";

export const REASON_TEXT: Record<Reason, string> = { window: "Termin nicht schaffbar", shift: "Schicht reicht nicht" };

export const customerTitle = (c: Customer | undefined) => c?.name ?? c?.address.label ?? "Kunde";

interface MoveProps {
  readonly id: string;
  readonly label: string;
  readonly current?: { day: string; technicianId: string };
  readonly week: readonly string[];
  readonly technicians: readonly { id: string; name: string }[];
  readonly disabled: boolean;
  readonly onMove: (id: string, day: string, technicianId: string) => void;
}

/** "Umsetzen": an einen anderen Techniker, auch an einem anderen Tag. */
function MoveSelect({ id, label, current, week, technicians, disabled, onMove }: MoveProps) {
  return (
    <select
      className="bulk-move"
      aria-label={`${label} umsetzen`}
      value=""
      disabled={disabled}
      onChange={(e) => {
        const [day, tech] = e.target.value.split("|");
        if (day && tech) onMove(id, day, tech);
      }}
    >
      <option value="">Umsetzen</option>
      {week.map((day) => (
        <optgroup key={day} label={dayName(day)}>
          {technicians
            .filter((t) => current?.day !== day || current.technicianId !== t.id)
            .map((t) => (
              <option key={t.id} value={`${day}|${t.id}`}>{t.name}</option>
            ))}
        </optgroup>
      ))}
    </select>
  );
}

interface Props {
  readonly day: string;
  readonly week: readonly string[];
  readonly tours: readonly PlanTour[];
  readonly leftovers: readonly Leftover[];
  readonly customers: ReadonlyMap<string, Customer>;
  readonly technicians: readonly { id: string; name: string }[];
  readonly colorOf: (id: string) => string;
  readonly busyIds: ReadonlySet<string>;
  readonly disabled: boolean;
  readonly onMove: (id: string, day: string, technicianId: string) => void;
}

const nameOf = (techs: Props["technicians"], id: string) => techs.find((t) => t.id === id)?.name ?? "Techniker";

/** Vorschau eines Tages: pro Techniker Farbe, Kunden mit Zeiten, Arbeitszeit und Ankunft am Ende. Rot: nicht eingeplant. */
export function DayPreview({ day, week, tours, leftovers, customers, technicians, colorOf, busyIds, disabled, onMove }: Props) {
  const filled = tours.filter((t) => t.stopIds.length > 0);
  const move = { week, technicians, disabled, onMove };
  return (
    <div className="sheet-stack">
      {filled.length === 0 && <p className="empty">Für {dayName(day)} ist noch nichts verteilt.</p>}
      {filled.map((tour) => {
        const times = new Map((tour.schedule ?? []).map((s) => [s.id, s]));
        return (
          <section key={tour.technicianId} className="bulk-tour" aria-label={`Tour von ${nameOf(technicians, tour.technicianId)}`}>
            <h4 className="bulk-tour-head">
              <span className="tour-dot" style={{ background: colorOf(tour.technicianId) }} aria-hidden="true" />
              {nameOf(technicians, tour.technicianId)}
              <span className="hint num">
                {[
                  `${tour.stopIds.length} Kunden`,
                  tour.workMinutes !== undefined && `${Math.floor(tour.workMinutes / 60)} h ${tour.workMinutes % 60} min`,
                  tour.endArrival && `Ankunft am Ende ${formatTime(tour.endArrival)} Uhr`,
                  busyIds.has(tour.technicianId) && "wird neu berechnet",
                ]
                  .filter(Boolean)
                  .join(", ")}
              </span>
            </h4>
            <ol className="bulk-stops">
              {tour.stopIds.map((id, i) => {
                const c = customers.get(id);
                const t = times.get(id);
                return (
                  <li key={id}>
                    <span className="bulk-num num" style={{ background: colorOf(tour.technicianId) }}>{i + 1}</span>
                    <span className="bulk-stop-text">
                      <strong>{customerTitle(c)}</strong>
                      {c?.name && <span>{c.address.label}</span>}
                      {t && (
                        <span className={`num${t.lateS > 0 ? " is-late-text" : ""}`}>
                          {formatTime(t.startAt)} bis {formatTime(t.leaveAt)} Uhr{t.lateS > 0 ? ", Termin wird verpasst" : ""}
                        </span>
                      )}
                    </span>
                    <MoveSelect id={id} label={customerTitle(c)} current={{ day, technicianId: tour.technicianId }} {...move} />
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
      {leftovers.length > 0 && (
        <section className="bulk-leftovers" aria-labelledby="leftover-title">
          <h4 id="leftover-title" className="bulk-tour-head">Nicht eingeplant ({leftovers.length})</h4>
          <ul className="bulk-stops">
            {leftovers.map((l) => {
              const c = customers.get(l.id);
              return (
                <li key={l.id}>
                  <span className="bulk-stop-text">
                    <strong>{customerTitle(c)}</strong>
                    <span>{[c?.name && c.address.label, `${dayName(l.day)}: ${REASON_TEXT[l.reason]}`].filter(Boolean).join(", ")}</span>
                  </span>
                  <MoveSelect id={l.id} label={customerTitle(c)} {...move} />
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}

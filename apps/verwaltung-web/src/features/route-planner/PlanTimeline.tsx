import { formatTime } from "../../lib/formatTime";
import type { PlanView } from "./planView";

interface Props {
  readonly view: PlanView;
  /** "16:30" und die ISO-Zeit des Schichtendes. */
  readonly shiftEnd: { readonly text: string; readonly iso: string } | undefined;
  /** Name des Ziels, z. B. "Filiale Köln". */
  readonly endLabel?: string | undefined;
}

const HINT = "Verschiebe den Stopp auf morgen oder gib ihn einem anderen Techniker.";

/** Der berechnete Tag: pro Stopp Ankunft, Arbeit und Abfahrt auf einer gemeinsamen Zeitleiste. */
export function PlanTimeline({ view, shiftEnd, endLabel }: Props) {
  const first = Date.parse(view.rows[0]!.arriveAt) - 10 * 60000;
  const last = Math.max(Date.parse(view.endAt), shiftEnd ? Date.parse(shiftEnd.iso) : 0);
  const pct = (iso: string) => `${Math.min(100, Math.max(0, ((Date.parse(iso) - first) / (last - first)) * 100))}%`;
  const width = (from: string, to: string) => `${Math.max(1, ((Date.parse(to) - Date.parse(from)) / (last - first)) * 100)}%`;
  const missed = view.rows.filter((r) => r.missed);
  return (
    <section className="plan" aria-label="Berechneter Tagesplan">
      <h3>Tagesplan</h3>
      <ol className="plan-rows">
        {view.rows.map((r) => (
          <li key={r.id} className={r.missed ? "is-missed" : undefined}>
            <span className="plan-label">{r.label}</span>
            <span className="plan-times num">
              {formatTime(r.arriveAt)} bis {formatTime(r.leaveAt)}
            </span>
            <span className="plan-track" aria-hidden="true">
              {r.waitMin > 0 && <span className="plan-wait" style={{ left: pct(r.arriveAt), width: width(r.arriveAt, r.startAt) }} />}
              <span className="plan-work" style={{ left: pct(r.startAt), width: width(r.startAt, r.leaveAt) }} />
              {shiftEnd && <span className="plan-shiftend" style={{ left: pct(shiftEnd.iso) }} />}
            </span>
            <span className="plan-note">
              {r.waitMin > 0 && `Wartet ${r.waitMin} min. `}
              {r.workMin} min Arbeit
            </span>
          </li>
        ))}
      </ol>
      <p className="plan-end num">
        Letzter Kunde fertig um {formatTime(view.endAt)} Uhr{shiftEnd ? `, Schichtende ${shiftEnd.text} Uhr` : ""}.
      </p>
      {view.endArrival && (
        <p className="plan-end num">
          Ankunft {endLabel ?? "am Ziel"} {formatTime(view.endArrival)}
        </p>
      )}
      {missed.map((r) => (
        <p key={r.id} className="plan-warning" role="alert">
          Der Termin bei {r.label} wird verpasst{r.lateMin > 0 ? ` (${r.lateMin} min zu spät)` : ""}. {HINT}
        </p>
      ))}
      {view.overShift && (
        <p className="plan-warning" role="alert">
          Der Tag endet nach Schichtende. {HINT}
        </p>
      )}
    </section>
  );
}

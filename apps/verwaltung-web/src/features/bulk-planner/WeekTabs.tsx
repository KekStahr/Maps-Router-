import { addDays, dayDate, dayName } from "./week";

interface Props {
  readonly week: readonly string[];
  readonly active: string;
  readonly counts: Readonly<Record<string, number>>;
  readonly onPick: (day: string) => void;
  readonly onWeek: (monday: string) => void;
}

/** Montag bis Freitag der gewählten Woche, mit Zahl der eingeplanten Kunden. */
export function WeekTabs({ week, active, counts, onPick, onWeek }: Props) {
  const monday = week[0]!;
  return (
    <div className="bulk-week">
      <button type="button" className="icon-btn" aria-label="Vorige Woche" onClick={() => onWeek(addDays(monday, -7))}>
        <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M12.5 4.5L7 10l5.5 5.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
      </button>
      <div className="bulk-days" role="group" aria-label="Tag der Woche">
        {week.map((day) => (
          <button key={day} type="button" aria-pressed={day === active} onClick={() => onPick(day)}>
            <span>{dayName(day).slice(0, 2)}</span>
            <span className="num">{dayDate(day)}</span>
            <span className="bulk-day-count num" data-zero={!counts[day]} aria-label={`${counts[day] ?? 0} Kunden`}>{counts[day] ?? 0}</span>
          </button>
        ))}
      </div>
      <button type="button" className="icon-btn" aria-label="Nächste Woche" onClick={() => onWeek(addDays(monday, 7))}>
        <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M7.5 4.5L13 10l-5.5 5.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
      </button>
    </div>
  );
}

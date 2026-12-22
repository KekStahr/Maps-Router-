import type { FullTour } from "../../data/rows";
import { dayBarMarks } from "./dayBarMarks";

interface Props {
  readonly tour: FullTour | undefined;
  readonly shiftStart: string;
  readonly shiftEnd: string;
  readonly now: number;
  /** "07:30" und "16:30" für die Beschriftung. */
  readonly label: string;
}

/** Der Arbeitstag als Leiste: vergangene Zeit gefüllt, Stopps als Marken, "jetzt" als Strich. */
export function DayBar({ tour, shiftStart, shiftEnd, now, label }: Props) {
  const { ticks, now: at } = dayBarMarks(tour, shiftStart, shiftEnd, now);
  const open = ticks.filter((t) => t.kind !== "done").length;
  const text = `Arbeitstag ${label}, ${ticks.length - open} von ${ticks.length} Stopps erledigt`;
  return (
    <div className="daybar" role="img" aria-label={ticks.length ? text : `Arbeitstag ${label}, keine Stopps`}>
      <span className="daybar-fill" style={{ width: `${at * 100}%` }} />
      {ticks.map((t, i) => (
        <span key={i} className={`daybar-tick is-${t.kind}`} style={{ left: `${t.at * 100}%` }} />
      ))}
      <span className="daybar-now" style={{ left: `${at * 100}%` }} />
    </div>
  );
}

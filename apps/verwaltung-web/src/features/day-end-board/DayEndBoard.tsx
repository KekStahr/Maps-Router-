import type { FullTour } from "../../data/rows";
import { dayEndText } from "./dayEndText";

interface Props {
  readonly tours: readonly FullTour[];
  readonly names: ReadonlyMap<string, string>;
}

/** Wer nach Hause oder zur Filiale fährt, und seit wann. */
export function DayEndBoard({ tours, names }: Props) {
  const chosen = tours.flatMap((t) => (t.day_end ? [{ tour: t, dayEnd: t.day_end }] : []));
  if (chosen.length === 0) return <p className="empty">Noch niemand hat Feierabend gewählt.</p>;
  return (
    <ul className="dayend-chips">
      {chosen.map(({ tour, dayEnd }) => (
        <li key={tour.id}>
          <strong>{names.get(tour.technician_id) ?? "Ein Techniker"}</strong>
          <span>{dayEndText(dayEnd)}</span>
        </li>
      ))}
    </ul>
  );
}

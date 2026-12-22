import type { FullTour } from "../../data/rows";
import { formatTime } from "../../lib/formatTime";

/** "Nach Hause, gewählt um 16:42 Uhr" oder "Filiale Köln, gewählt um 16:42 Uhr, angekommen 17:05 Uhr". */
export function dayEndText(dayEnd: NonNullable<FullTour["day_end"]>): string {
  const where = dayEnd.choice === "nach-hause" ? "Nach Hause" : `Filiale ${dayEnd.branch?.name ?? ""}`.trim();
  const arrived = dayEnd.arrived_at ? `, angekommen ${formatTime(dayEnd.arrived_at)} Uhr` : "";
  return `${where}, gewählt um ${formatTime(dayEnd.chosen_at)} Uhr${arrived}`;
}

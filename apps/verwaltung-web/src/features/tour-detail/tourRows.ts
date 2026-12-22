import type { FullStop } from "../../data/rows";
import { formatTime } from "../../lib/formatTime";

export type RowKind = "done" | "current" | "upcoming" | "unreachable" | "skipped";

export interface DetailRow {
  readonly id: string;
  readonly number: number;
  readonly label: string;
  readonly kind: RowKind;
  readonly text: string;
  /** Notiz des Technikers und Zahl der Versuche, nur bei nicht erreicht oder übersprungen. */
  readonly extra?: string;
}

const KIND: Record<string, RowKind> = { erledigt: "done", unterwegs: "current", offen: "upcoming", "nicht-erreicht": "unreachable", uebersprungen: "skipped" };

/** Zeilen für die Tour im Technikerpanel: was erledigt ist, was läuft, was kommt, was nicht geklappt hat. */
export function detailRows(stops: readonly FullStop[]): DetailRow[] {
  return stops.map((s, i) => {
    const kind = KIND[s.status] ?? "upcoming";
    const at = (iso: string | null | undefined) => (iso ? ` ${formatTime(iso)}` : "");
    const text = {
      done: `Erledigt${at(s.arrived_at)}`,
      current: s.eta_at ? `Unterwegs, Ankunft etwa${at(s.eta_at)}` : "Unterwegs",
      upcoming: s.eta_at ? `Ankunft etwa${at(s.eta_at)}` : "Noch offen",
      unreachable: `Nicht erreicht${at(s.last_unreachable_at)}`,
      skipped: "Übersprungen",
    }[kind];
    const attempts = s.attempts && s.attempts > 1 ? `${s.attempts} Versuche` : "";
    const extra = kind === "unreachable" || kind === "skipped" ? [s.outcome_note, attempts].filter(Boolean).join(", ") : "";
    return { id: s.id, number: i + 1, label: s.label, kind, text, ...(extra && { extra }) };
  });
}

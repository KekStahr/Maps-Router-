import { todayInBerlin } from "@maps/backend-client";
import { formatTime } from "../../lib/formatTime";
import { berlinIso } from "../schedule/shiftTimes";

export type AppointmentKind = "none" | "fixed" | "window";

export interface AppointmentFields {
  readonly kind: AppointmentKind;
  /** "HH:MM" */
  readonly from: string;
  readonly to: string;
}

/** Aus den gespeicherten Zeiten die Eingabefelder machen. */
export function toFields(windowFrom: string | null, windowTo: string | null): AppointmentFields {
  if (!windowFrom || !windowTo) return { kind: "none", from: "", to: "" };
  const from = formatTime(windowFrom);
  const to = formatTime(windowTo);
  return { kind: from === to ? "fixed" : "window", from, to };
}

/** Aus den Eingabefeldern die Zeiten für heute machen. Unvollständig = kein Termin. */
export function fromFields(fields: AppointmentFields, date = todayInBerlin()) {
  if (fields.kind === "none" || !fields.from) return { windowFrom: undefined, windowTo: undefined };
  if (fields.kind === "fixed") {
    const at = berlinIso(date, fields.from);
    return { windowFrom: at, windowTo: at };
  }
  if (!fields.to || fields.to < fields.from) return { windowFrom: undefined, windowTo: undefined };
  return { windowFrom: berlinIso(date, fields.from), windowTo: berlinIso(date, fields.to) };
}

/** "Termin 10:00" oder "Fenster 10:00 bis 12:00", sonst nichts. */
export function appointmentText(windowFrom: string | null, windowTo: string | null): string {
  const f = toFields(windowFrom, windowTo);
  if (f.kind === "fixed") return `Termin ${f.from} Uhr`;
  if (f.kind === "window") return `Fenster ${f.from} bis ${f.to} Uhr`;
  return "";
}

import type { CompanySettings, Technician } from "../../data/rows";

/** "07:30:00" wird "07:30". */
export const hhmm = (time: string): string => time.slice(0, 5);

const parts = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Berlin",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** Unterschied Berlin zu UTC in Minuten zu diesem Zeitpunkt (60 im Winter, 120 im Sommer). */
function berlinOffsetMinutes(at: number): number {
  const p = Object.fromEntries(parts.formatToParts(new Date(at)).map((x) => [x.type, x.value]));
  return (Date.UTC(+p.year!, +p.month! - 1, +p.day!, +p.hour!, +p.minute!) - at) / 60000;
}

/** Uhrzeit "HH:MM" an einem Berlin-Datum "YYYY-MM-DD" als ISO-Zeit (UTC). */
export function berlinIso(date: string, time: string): string {
  const [y, mo, d] = date.split("-").map(Number) as [number, number, number];
  const [h, mi] = time.split(":").map(Number) as [number, number];
  const wall = Date.UTC(y, mo - 1, d, h, mi);
  // Zweimal gerechnet, damit die Stunde der Zeitumstellung stimmt.
  const first = wall - berlinOffsetMinutes(wall) * 60000;
  return new Date(wall - berlinOffsetMinutes(first) * 60000).toISOString();
}

/** Schicht des Technikers: eigene, sonst die der Firma. */
export function shiftOf(technician: Pick<Technician, "shift_start" | "shift_end">, company: Pick<CompanySettings, "shift_start" | "shift_end">) {
  const own = technician.shift_start !== null && technician.shift_end !== null;
  return {
    start: hhmm(own ? technician.shift_start! : company.shift_start),
    end: hhmm(own ? technician.shift_end! : company.shift_end),
    own,
  };
}

/** Pause und Einsatzdauer: eigene Angabe des Technikers, sonst Firmenvorgabe. */
export function minutesOf(
  technician: Pick<Technician, "break_minutes" | "service_minutes">,
  company: Pick<CompanySettings, "break_minutes" | "service_minutes">,
): { readonly breakMinutes: number; readonly serviceMinutes: number } {
  return {
    breakMinutes: technician.break_minutes ?? company.break_minutes,
    serviceMinutes: technician.service_minutes ?? company.service_minutes,
  };
}

/** Minuten für einen Einsatz: eigene Angabe am Stopp, sonst die Vorgabe (Techniker oder Firma), plus Parken. */
export function serviceMinutesFor(
  stop: { readonly serviceMinutes: number | null },
  defaultMinutes: number,
  parkingMinutes: number,
): number {
  return (stop.serviceMinutes ?? defaultMinutes) + parkingMinutes;
}

/** Abfahrt: Schichtbeginn heute, oder jetzt, wenn der schon vorbei ist. */
export function departAt(shiftStartIso: string, now: number): string {
  return new Date(Math.max(Date.parse(shiftStartIso), now)).toISOString();
}

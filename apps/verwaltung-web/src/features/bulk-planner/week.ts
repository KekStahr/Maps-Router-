/** Tage als "YYYY-MM-DD" (Berliner Kalendertag), gerechnet in UTC, damit keine Zeitzone stört. */
const toDate = (day: string) => new Date(`${day}T12:00:00Z`);
const toDay = (d: Date) => d.toISOString().slice(0, 10);

export function addDays(day: string, n: number): string {
  const d = toDate(day);
  d.setUTCDate(d.getUTCDate() + n);
  return toDay(d);
}

/** Montag der Woche. Samstag und Sonntag zählen schon zur nächsten Woche. */
export function mondayOf(day: string): string {
  const weekday = toDate(day).getUTCDay(); // 0 = Sonntag
  return addDays(day, weekday === 0 ? 1 : weekday === 6 ? 2 : 1 - weekday);
}

/** Montag bis Freitag. */
export const workWeek = (monday: string): string[] => [0, 1, 2, 3, 4].map((i) => addDays(monday, i));

const weekdayName = new Intl.DateTimeFormat("de-DE", { weekday: "long", timeZone: "UTC" });
const shortDate = new Intl.DateTimeFormat("de-DE", { day: "2-digit", month: "2-digit", timeZone: "UTC" });

/** "Dienstag" */
export const dayName = (day: string) => weekdayName.format(toDate(day));
/** "23.12." */
export const dayDate = (day: string) => shortDate.format(toDate(day));

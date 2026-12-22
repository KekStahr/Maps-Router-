const timeFormat = new Intl.DateTimeFormat("de-DE", {
  timeZone: "Europe/Berlin",
  hour: "2-digit",
  minute: "2-digit",
});

/** "14:35" in deutscher Zeit. */
export function formatTime(iso: string): string {
  return timeFormat.format(new Date(iso));
}

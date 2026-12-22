export interface ActivityEvent {
  readonly id: number;
  readonly technician_id: string;
  readonly kind: string;
  readonly detail: string | null;
  readonly created_at: string;
}

/** Diese Ereignisse erscheinen zusätzlich kurz als Hinweis. */
const POPUP_KINDS = new Set(["tour-start", "nach-hause", "zur-filiale", "angekommen-filiale"]);

export function isPopupKind(kind: string): boolean {
  return POPUP_KINDS.has(kind);
}

/** Satz für den Verlauf, `undefined` bei unbekannter Art (zukünftige Ereignisse nicht anzeigen). */
export function activityText(event: Pick<ActivityEvent, "kind" | "detail">, name: string): string | undefined {
  const detail = event.detail ?? "";
  switch (event.kind) {
    case "tour-start":
      return `${name} startet und fährt zu ${detail}`;
    case "faehrt-zu-kunde":
      return `${name} fährt zu ${detail}`;
    case "angekommen-kunde":
      return `${name} ist bei ${detail} angekommen`;
    case "nach-hause":
      return `${name} fährt nach ${detail} nach Hause. Position ist aus.`;
    case "zur-filiale":
      return `${name} fährt zurück zur Filiale ${detail}`;
    case "angekommen-filiale":
      return `${name} ist an der Filiale ${detail} angekommen. Position ist aus.`;
    default:
      return undefined;
  }
}

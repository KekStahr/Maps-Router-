import type { AppStop } from "../tour/toStops";
import { formatWindow, hhmm } from "../stops/text";

export type CardTone = "done" | "skipped" | "unreachable" | "current" | "open";

export type CarouselItem =
  | { readonly kind: "stop"; readonly key: string; readonly stop: AppStop; readonly number: number; readonly tone: CardTone; readonly tappable: boolean }
  | { readonly kind: "day-end"; readonly key: typeof DAY_END_KEY };

export const DAY_END_KEY = "day-end";

const finished = (s: AppStop) => s.status === "erledigt" || s.status === "uebersprungen";

/** Der aktuelle Stopp: unterwegs, sonst nicht erreicht (bleibt aktuell, wie in der Datenbank), sonst der erste offene. */
export function currentStopId(stops: readonly AppStop[]): string | undefined {
  return (
    stops.find((s) => s.status === "unterwegs") ??
    stops.find((s) => s.status === "nicht-erreicht") ??
    stops.find((s) => s.status === "offen")
  )?.id;
}

/**
 * Karten des Tages: Erledigte und Übersprungene links, dann der Rest in Tour-Reihenfolge, am Ende "Tagesende".
 * Die Nummer bleibt die Position in der Tour, damit "Stopp 3" nicht springt. `stops` ist schon sortiert (toStops).
 */
export function carouselItems(stops: readonly AppStop[]): CarouselItem[] {
  const current = currentStopId(stops);
  const numbered = stops.map((stop, i) => ({ stop, number: i + 1 }));
  const ordered = [...numbered.filter((n) => finished(n.stop)), ...numbered.filter((n) => !finished(n.stop))];
  return [
    ...ordered.map(({ stop, number }) => ({
      kind: "stop" as const,
      key: stop.id,
      stop,
      number,
      tone: toneOf(stop, current),
      tappable: !finished(stop),
    })),
    { kind: "day-end", key: DAY_END_KEY },
  ];
}

function toneOf(stop: AppStop, current: string | undefined): CardTone {
  if (stop.status === "erledigt") return "done";
  if (stop.status === "uebersprungen") return "skipped";
  if (stop.status === "nicht-erreicht") return "unreachable";
  return stop.id === current ? "current" : "open";
}

/** Welche Karte den Fokus hat: die angetippte, solange sie antippbar ist, sonst der aktuelle Stopp (oder Tagesende). */
export function resolveFocus(items: readonly CarouselItem[], tapped: string | null, current: string | undefined): string {
  const hit = tapped !== null && items.find((i) => i.key === tapped);
  if (hit && (hit.kind === "day-end" || hit.tappable)) return hit.key;
  return current ?? DAY_END_KEY;
}

/** Nachfragen, wenn ein Stopp NACH dem aktuellen das nächste Ziel werden soll (der aktuelle Kunde würde übersprungen). */
export function needsSkipConfirm(stops: readonly AppStop[], targetId: string): boolean {
  const current = currentStopId(stops);
  if (!current || current === targetId) return false;
  return stops.findIndex((s) => s.id === targetId) > stops.findIndex((s) => s.id === current);
}

export interface StatusLabel {
  readonly text: string;
  readonly tone: CardTone;
}

/** Kleines Schild auf der Karte; `undefined` für offene Stopps. */
export function statusLabel(stop: Pick<AppStop, "status" | "lastUnreachableAt">): StatusLabel | undefined {
  switch (stop.status) {
    case "erledigt":
      return { text: "erledigt", tone: "done" };
    case "uebersprungen":
      return { text: "übersprungen", tone: "skipped" };
    case "nicht-erreicht":
      return { text: stop.lastUnreachableAt ? `nicht erreicht ${hhmm(stop.lastUnreachableAt)}` : "nicht erreicht", tone: "unreachable" };
    case "unterwegs":
      return { text: "unterwegs", tone: "current" };
    default:
      return undefined;
  }
}

/** Zeit auf der Karte: geschätzte Ankunft solange offen, sonst der Termin. */
export function cardTime(stop: AppStop): string | undefined {
  if (stop.etaAt && !finished(stop)) return `ca. ${hhmm(stop.etaAt)} Uhr`;
  return formatWindow(stop.windowFrom, stop.windowTo);
}

/** Kurzer Hinweis: Etage und ob das Büro eine Info hinterlassen hat. */
export function cardHint(stop: Pick<AppStop, "floor" | "note">): string | undefined {
  const parts = [stop.floor && `Etage ${stop.floor}`, stop.note?.trim() && "Info vom Büro"].filter(Boolean);
  return parts.length ? parts.join(" · ") : undefined;
}

/** Kartenbreite: auf dem Handy fast voll, auf dem Tablet höchstens 360. */
export const cardWidth = (windowWidth: number): number => Math.min(360, Math.round(windowWidth * 0.8));

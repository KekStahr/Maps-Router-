import type { StopSchedule } from "@maps/backend-client";

/** Vorschau einer Tour: Kunden in Reihenfolge, Zeiten sobald gerechnet. */
export interface PlanTour {
  readonly technicianId: string;
  readonly stopIds: readonly string[];
  readonly schedule?: readonly StopSchedule[];
  readonly endArrival?: string;
  readonly workMinutes?: number;
}

export type Reason = "window" | "shift";

/** Konnte bis Freitag nicht verteilt werden, oder fester Termin, der nicht passt. */
export interface Leftover {
  readonly id: string;
  readonly day: string;
  readonly reason: Reason;
}

/** Automatisch auf einen späteren Tag geschoben. */
export interface Moved {
  readonly id: string;
  readonly from: string;
  readonly to: string;
  readonly reason: Reason;
}

export interface WeekState {
  /** Tag "YYYY-MM-DD" → Touren dieses Tages. */
  readonly days: Readonly<Record<string, readonly PlanTour[]>>;
  readonly leftovers: readonly Leftover[];
}

export const emptyWeek: WeekState = { days: {}, leftovers: [] };

export interface DayResult {
  readonly tours: readonly PlanTour[];
  readonly unassigned: readonly { readonly stopId: string; readonly reason: Reason }[];
}

/** Das Gateway nimmt höchstens 60 Kunden auf einmal. */
export const MAX_STOPS = 60;

const idsOf = (tours: readonly PlanTour[] | undefined) => (tours ?? []).flatMap((t) => t.stopIds);

/**
 * Verteilt `entered` am Tag `start` zusammen mit dem, was der Tag schon hat. Was nicht passt, rutscht
 * auf den nächsten Werktag und wird dort mit dessen Kunden neu verteilt, längstens bis Freitag.
 * Kunden mit festem Termin (`isFixed`) bleiben am Tag und landen bei den nicht eingeplanten.
 */
export async function cascade(input: {
  readonly week: readonly string[];
  readonly start: string;
  readonly entered: readonly string[];
  readonly state: WeekState;
  readonly isFixed: (id: string) => boolean;
  readonly distribute: (day: string, stopIds: readonly string[]) => Promise<DayResult>;
}): Promise<{ state: WeekState; moved: Moved[] }> {
  const { week, isFixed } = input;
  const days = { ...input.state.days };
  const touched = new Set(input.entered);
  const leftovers: Leftover[] = [];
  const firstMove = new Map<string, { from: string; reason: Reason }>();
  let carry = [...input.entered];

  for (let i = week.indexOf(input.start); i >= 0 && i < week.length; i++) {
    const day = week[i]!;
    if (i > week.indexOf(input.start) && carry.length === 0) break;
    const all = [...idsOf(days[day]).filter((id) => !carry.includes(id)), ...carry];
    all.forEach((id) => touched.add(id));
    const result = all.length ? await input.distribute(day, all.slice(0, MAX_STOPS)) : { tours: [], unassigned: [] };
    days[day] = result.tours;
    const rest = [...result.unassigned, ...all.slice(MAX_STOPS).map((stopId) => ({ stopId, reason: "shift" as const }))];
    carry = [];
    const next = week[i + 1];
    for (const { stopId, reason } of rest) {
      if (isFixed(stopId) || !next) {
        leftovers.push({ id: stopId, day, reason });
        continue;
      }
      if (!firstMove.has(stopId)) firstMove.set(stopId, { from: day, reason });
      carry.push(stopId);
    }
  }

  const finalDay = new Map(Object.entries(days).flatMap(([day, tours]) => idsOf(tours).map((id) => [id, day] as const)));
  const moved: Moved[] = [];
  for (const [id, { from, reason }] of firstMove) {
    const to = finalDay.get(id);
    if (to) moved.push({ id, from, to, reason });
  }
  return {
    state: { days, leftovers: [...input.state.leftovers.filter((l) => !touched.has(l.id)), ...leftovers] },
    moved,
  };
}

/**
 * Kunden von Hand umsetzen: zu einem Techniker an einem Tag (auch aus der roten Liste).
 * Die Zeiten der betroffenen Touren werden gelöscht, bis sie neu gerechnet sind.
 */
export function moveStop(
  state: WeekState,
  id: string,
  target: { readonly day: string; readonly technicianId: string },
): { state: WeekState; affected: { day: string; technicianId: string }[] } {
  const affected: { day: string; technicianId: string }[] = [target];
  const days: Record<string, readonly PlanTour[]> = {};
  for (const [day, tours] of Object.entries(state.days)) {
    days[day] = tours.map((t) => {
      if (!t.stopIds.includes(id)) return t;
      if (day !== target.day || t.technicianId !== target.technicianId) affected.push({ day, technicianId: t.technicianId });
      return { technicianId: t.technicianId, stopIds: t.stopIds.filter((s) => s !== id) };
    });
  }
  const targetTours = days[target.day] ?? [];
  const has = targetTours.some((t) => t.technicianId === target.technicianId);
  days[target.day] = has
    ? targetTours.map((t) => (t.technicianId === target.technicianId ? { technicianId: t.technicianId, stopIds: [...t.stopIds, id] } : t))
    : [...targetTours, { technicianId: target.technicianId, stopIds: [id] }];
  return { state: { days, leftovers: state.leftovers.filter((l) => l.id !== id) }, affected };
}

/** Neu gerechnete Zeiten einer Tour eintragen (Reihenfolge aus dem Ergebnis). */
export function setTour(state: WeekState, day: string, tour: PlanTour): WeekState {
  const tours = state.days[day] ?? [];
  return { ...state, days: { ...state.days, [day]: tours.map((t) => (t.technicianId === tour.technicianId ? tour : t)) } };
}

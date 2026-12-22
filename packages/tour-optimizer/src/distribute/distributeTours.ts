import { seededRandom } from "../testing/randomMatrix";
import { cheapestInsertion, insertInOrder } from "./construct";
import { improve } from "./improve";
import { evalRoute } from "./route";
import { isBetter, State } from "./state";
import type { DistributedStop, DistributeToursInput, DistributeToursResult, UnassignedStop } from "./types";

/** Runden "zerstören und neu aufbauen": kleine Fälle oft, große seltener (60 Stopps / 10 Techniker: 10 Runden, ca. 0,5 s). */
const ruinRounds = (stops: number) => Math.min(100, Math.floor(600 / Math.max(1, stops)));

function check(input: DistributeToursInput): void {
  const size = input.matrix.length;
  const isIndex = (i: number | undefined) => i === undefined || (Number.isInteger(i) && i >= 0 && i < size);
  if (input.matrix.some((row) => row.length !== size || row.some((v) => !Number.isFinite(v) || v < 0))) {
    throw new RangeError("Matrix muss quadratisch sein, mit endlichen Werten >= 0");
  }
  for (const t of input.technicians) {
    if (!isIndex(t.startIndex) || !isIndex(t.endIndex)) throw new RangeError(`Techniker ${t.id}: Index außerhalb der Matrix`);
  }
  for (const s of input.stops) {
    if (!isIndex(s.matrixIndex) || !(s.serviceS >= 0)) throw new RangeError(`Stopp ${s.id}: ungültig`);
  }
}

/** Seed-gemischte Reihenfolge 0..n-1 (Fisher-Yates). */
function shuffled(n: number, rnd: () => number): number[] {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j] as number, a[i] as number];
  }
  return a;
}

/**
 * Verteilt Stopps auf Techniker (VRP mit Zeitfenstern). Termine und Schichtende sind harte Grenzen: was nirgends
 * passt, bleibt offen. Ziel lexikografisch: offene Stopps, Verspätung, Überstunden, Fahrzeit + Ausgewogenheit
 * (siehe BALANCE_WEIGHT). Billigstes Einfügen, dann lokale Suche. Gleiche Eingabe und Seed = gleiches Ergebnis.
 */
export function distributeTours(input: DistributeToursInput): DistributeToursResult {
  check(input);
  const rnd = seededRandom(input.seed ?? 1);
  const techOrder = shuffled(input.technicians.length, rnd);
  let state = new State(input, input.technicians.map(() => []), input.stops.map((_, i) => i));
  cheapestInsertion(state);
  improve(state, techOrder);
  // Zerstören und neu aufbauen: ein paar zufällige Stopps herausnehmen, neu einfügen, verbessern; nur Besseres behalten.
  for (let round = 0; round < ruinRounds(input.stops.length); round++) {
    const assigned = state.routes.flat();
    const count = 2 + Math.floor(rnd() * Math.max(1, assigned.length * 0.3));
    const out = shuffled(assigned.length, rnd).slice(0, count).map((i) => assigned[i] as number);
    const next = new State(input, state.routes.map((seq) => seq.filter((s) => !out.includes(s))), [...state.unassigned, ...out]);
    insertInOrder(next, out);
    improve(next, techOrder);
    if (isBetter(next.cost, state.cost)) state = next;
  }

  const assignments = input.technicians.map((t, i) => {
    const seq = state.routes[i] as number[];
    const schedule: DistributedStop[] = [];
    const r = evalRoute(input, i, seq, schedule);
    return {
      technicianId: t.id,
      order: schedule.map((s) => s.id),
      schedule,
      endAt: r.endAt,
      ...(r.endArrivalAt !== undefined && { endArrivalAt: r.endArrivalAt }),
      workMinutes: Math.round(r.workS / 60),
    };
  });
  const unassigned: UnassignedStop[] = [...state.unassigned].sort((a, b) => a - b).map((u) => ({
    stopId: (input.stops[u] as { id: string }).id,
    // Schafft jemand den Termin als einzigen Stopp, fehlt nur Platz in der Schicht.
    reason: input.technicians.some((_, t) => evalRoute(input, t, [u]).lateS === 0) ? "shift" : "window",
  }));
  return { assignments, unassigned };
}

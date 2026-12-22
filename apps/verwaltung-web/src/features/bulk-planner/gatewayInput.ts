import type { BranchRow, DistributeInput, DistributeResult, GatewayClient, PlanResult } from "@maps/backend-client";
import type { AddressSuggestion, LatLng } from "@maps/domain";
import type { CompanySettings, Technician } from "../../data/rows";
import { defaultEnd, defaultStart, resolvePlace } from "../route-planner/endpoints";
import { berlinIso, minutesOf, shiftOf } from "../schedule/shiftTimes";
import type { DayResult, PlanTour } from "./weekPlan";

/** Ein Kunde aus dem Adressfeld, nach der Adresssuche. Termin "HH:MM" gilt für den Tag der Eingabe. */
export interface Customer {
  readonly id: string;
  readonly name?: string;
  readonly address: AddressSuggestion;
  readonly minutes?: number;
  readonly from?: string;
  readonly to?: string;
  /** Tag, an dem die Adresse eingegeben wurde. Mit Termin bleibt der Kunde an diesem Tag. */
  readonly day: string;
}

export const isFixed = (c: Customer | undefined) => c?.from !== undefined;

export type TechnicianInput = DistributeInput["technicians"][number];

/** Start, Ende, Schicht und Pause aus dem Profil, sonst die Firmenvorgabe. Ohne Startpunkt die Hauptadresse. */
export function technicianInput(t: Technician, company: CompanySettings, branches: readonly BranchRow[], day: string): TechnicianInput | undefined {
  const main = branches[0];
  const start: LatLng | undefined = resolvePlace(defaultStart(t, branches), t, branches)?.position ?? (main && { lat: main.lat, lng: main.lng });
  if (!start) return undefined;
  const end = resolvePlace(defaultEnd(t, branches), t, branches)?.position;
  const shift = shiftOf(t, company);
  return {
    id: t.id,
    start,
    ...(end && { end }),
    shiftStart: berlinIso(day, shift.start),
    shiftEnd: berlinIso(day, shift.end),
    breakMinutes: minutesOf(t, company).breakMinutes,
  };
}

/** Kunde für das Gateway: Dauer der Zeile oder Firmenvorgabe, Termin (Uhrzeit) an diesem Tag. */
export function stopInput(c: Customer, company: CompanySettings, day = c.day) {
  return {
    id: c.id,
    lat: c.address.position.lat,
    lng: c.address.position.lng,
    serviceMinutes: c.minutes ?? company.service_minutes,
    ...(c.from !== undefined && { windowFrom: berlinIso(day, c.from), windowTo: berlinIso(day, c.to ?? c.from) }),
  };
}

export function toDayResult(result: DistributeResult): DayResult {
  return {
    tours: result.assignments.map((a) => ({
      technicianId: a.technicianId,
      stopIds: a.order,
      schedule: a.schedule,
      ...(a.endArrival && { endArrival: a.endArrival }),
      workMinutes: a.workMinutes,
    })),
    unassigned: result.unassigned.map((u) => ({ stopId: u.stopId, reason: u.reason })),
  };
}

/** Eine Tour nach dem Umsetzen neu durchrechnen (Reihenfolge darf sich ändern). */
export async function replanTour(
  gateway: Pick<GatewayClient, "plan">,
  tech: TechnicianInput,
  stops: readonly ReturnType<typeof stopInput>[],
  parkingMinutes: number,
): Promise<PlanTour> {
  if (stops.length === 0) return { technicianId: tech.id, stopIds: [] };
  const result: PlanResult = await gateway.plan({
    start: tech.start,
    stops: stops.map(({ id, lat, lng, serviceMinutes, windowFrom, windowTo }) => ({
      id,
      position: { lat, lng },
      serviceMinutes: serviceMinutes + parkingMinutes,
      ...(windowFrom && { windowFrom }),
      ...(windowTo && { windowTo }),
    })),
    departAt: tech.shiftStart,
    shiftEnd: tech.shiftEnd,
    ...(tech.breakMinutes !== undefined && { breakMinutes: tech.breakMinutes }),
    ...(tech.end && { end: tech.end }),
    mode: "auto",
  });
  const last = result.endArrival ?? result.endAt;
  return {
    technicianId: tech.id,
    stopIds: result.order,
    ...(result.schedule && { schedule: result.schedule }),
    ...(result.endArrival && { endArrival: result.endArrival }),
    // shortcut: Arbeitszeit = Schichtbeginn bis Ankunft am Ende; distribute rechnet evtl. anders.
    ...(last && { workMinutes: Math.round((Date.parse(last) - Date.parse(tech.shiftStart)) / 60000) }),
  };
}

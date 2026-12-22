import * as z from "zod";
import { latLngSchema } from "./latLngSchema";

const isoTime = z.iso.datetime({ offset: true });
const before = (a: string | undefined, b: string | undefined) => a === undefined || b === undefined || Date.parse(a) <= Date.parse(b);

/** Höchstwerte pro Anfrage: rechnet in unter einer Sekunde und bleibt eine Matrix-Anfrage beim Anbieter. */
export const MAX_DISTRIBUTE_TECHNICIANS = 10;
export const MAX_DISTRIBUTE_STOPS = 60;

const technicianSchema = z
  .strictObject({
    id: z.string().min(1).max(100),
    start: latLngSchema,
    end: latLngSchema.optional(),
    shiftStart: isoTime,
    shiftEnd: isoTime,
    breakMinutes: z.number().int().min(0).max(120).optional(),
  })
  .refine((t) => Date.parse(t.shiftStart) < Date.parse(t.shiftEnd), { path: ["shiftEnd"], error: "Schichtende vor Schichtbeginn" });

const stopSchema = z
  .strictObject({
    id: z.string().min(1).max(100),
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
    serviceMinutes: z.number().int().min(5).max(480),
    windowFrom: isoTime.optional(),
    windowTo: isoTime.optional(),
  })
  .refine((s) => before(s.windowFrom, s.windowTo), { path: ["windowTo"], error: "Terminende vor Terminbeginn" });

const unique = (ids: string[]) => new Set(ids).size === ids.length;

/** Body von POST /distribute: Stopps eines Tages auf mehrere Techniker verteilen. */
export const distributeRequestSchema = z
  .strictObject({
    day: z.iso.date(),
    /** Parken und Hinlaufen, kommt auf jede Arbeitszeit drauf. */
    parkingMinutes: z.number().int().min(0).max(60).optional(),
    technicians: z.array(technicianSchema).min(1).max(MAX_DISTRIBUTE_TECHNICIANS),
    stops: z.array(stopSchema).min(1).max(MAX_DISTRIBUTE_STOPS),
  })
  .refine((b) => unique(b.technicians.map((t) => t.id)), { path: ["technicians"], error: "Techniker-Ids müssen eindeutig sein" })
  .refine((b) => unique(b.stops.map((s) => s.id)), { path: ["stops"], error: "Stopp-Ids müssen eindeutig sein" });

export type DistributeRequest = z.output<typeof distributeRequestSchema>;

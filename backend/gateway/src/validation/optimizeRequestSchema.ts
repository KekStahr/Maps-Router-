import * as z from "zod";
import { latLngSchema, MAX_STOPS } from "./latLngSchema";

const isoTime = z.iso.datetime({ offset: true });

const stopSchema = z
  .strictObject({
    id: z.string().min(1).max(100),
    position: latLngSchema,
    /** Arbeitszeit beim Kunden in Minuten (nur mit `departAt`). */
    serviceMinutes: z.number().int().min(5).max(480).optional(),
    /** Kundentermin: Arbeitsbeginn frühestens `windowFrom`, spätestens `windowTo`. */
    windowFrom: isoTime.optional(),
    windowTo: isoTime.optional(),
  })
  .refine((s) => s.windowFrom === undefined || s.windowTo === undefined || Date.parse(s.windowFrom) <= Date.parse(s.windowTo), {
    path: ["windowTo"],
    error: "Das Terminende darf nicht vor dem Terminbeginn liegen",
  });

/**
 * Body von POST /optimize: Start, Stopps mit Id, optional der Stopp, der vorn bleibt.
 * Mit `departAt` kommt zusätzlich ein Zeitplan zurück (Schichtende, Pause, Termine, Dauer je Stopp).
 */
export const optimizeRequestSchema = z
  .strictObject({
    start: latLngSchema,
    stops: z.array(stopSchema).min(1).max(MAX_STOPS),
    pinFirstStopId: z.string().min(1).max(100).optional(),
    departAt: isoTime.optional(),
    shiftEnd: isoTime.optional(),
    /** Fester Endpunkt der Tour (z.B. Zuhause): Fahrt vom letzten Stopp dorthin zählt, Antwort enthält `endArrival`. */
    end: latLngSchema.optional(),
    breakMinutes: z.number().int().min(0).max(120).optional(),
    /** `auto`: Reihenfolge wird optimiert (Standard). `manuell`: Reihenfolge bleibt, nur Zeiten werden gerechnet. */
    mode: z.enum(["auto", "manuell"]).optional(),
  })
  .refine((body) => new Set(body.stops.map((s) => s.id)).size === body.stops.length, {
    path: ["stops"],
    error: "Stopp-Ids müssen eindeutig sein",
  })
  .refine(
    (body) =>
      body.pinFirstStopId === undefined || body.stops.some((s) => s.id === body.pinFirstStopId),
    { path: ["pinFirstStopId"], error: "Der festgehaltene Stopp fehlt in der Liste" },
  )
  .refine(
    (body) =>
      body.departAt !== undefined ||
      (body.shiftEnd === undefined &&
        body.end === undefined &&
        body.breakMinutes === undefined &&
        body.mode === undefined &&
        body.stops.every((s) => s.serviceMinutes === undefined && s.windowFrom === undefined && s.windowTo === undefined)),
    { path: ["departAt"], error: "Zeitangaben brauchen departAt" },
  );

export type OptimizeRequest = z.output<typeof optimizeRequestSchema>;

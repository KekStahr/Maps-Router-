import * as z from "zod";
import { latLngSchema, MAX_STOPS } from "./latLngSchema";

const stopSchema = z.strictObject({
  id: z.string().min(1).max(100),
  position: latLngSchema,
});

/** Body von POST /optimize: Start, Stopps mit Id, optional der Stopp, der vorn bleibt. */
export const optimizeRequestSchema = z
  .strictObject({
    start: latLngSchema,
    stops: z.array(stopSchema).min(1).max(MAX_STOPS),
    pinFirstStopId: z.string().min(1).max(100).optional(),
  })
  .refine((body) => new Set(body.stops.map((s) => s.id)).size === body.stops.length, {
    path: ["stops"],
    error: "Stopp-Ids müssen eindeutig sein",
  })
  .refine(
    (body) =>
      body.pinFirstStopId === undefined || body.stops.some((s) => s.id === body.pinFirstStopId),
    { path: ["pinFirstStopId"], error: "Der festgehaltene Stopp fehlt in der Liste" },
  );

export type OptimizeRequest = z.output<typeof optimizeRequestSchema>;

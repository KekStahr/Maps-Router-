import * as z from "zod";
import { latLngSchema, MAX_STOPS } from "./latLngSchema";

/** Body von POST /route: Start und die Stopps in Fahrreihenfolge. */
export const routeRequestSchema = z.strictObject({
  start: latLngSchema,
  stops: z.array(latLngSchema).min(1).max(MAX_STOPS),
});

export type RouteRequest = z.output<typeof routeRequestSchema>;

import * as z from "zod";
import { latLngSchema } from "./latLngSchema";

/** Query von GET /addresses: Suchtext, optional Position, in deren Nähe gesucht wird. */
export const addressQuerySchema = z
  .object({
    q: z.string().trim().min(1).max(200),
    lat: z.coerce.number().optional(),
    lng: z.coerce.number().optional(),
  })
  .refine((query) => (query.lat === undefined) === (query.lng === undefined), {
    path: ["lat"],
    error: "lat und lng nur zusammen angeben",
  })
  .refine(
    (query) =>
      query.lat === undefined ||
      query.lng === undefined ||
      latLngSchema.safeParse({ lat: query.lat, lng: query.lng }).success,
    { path: ["lat"], error: "Position außerhalb des gültigen Bereichs" },
  );

export type AddressQuery = z.output<typeof addressQuerySchema>;

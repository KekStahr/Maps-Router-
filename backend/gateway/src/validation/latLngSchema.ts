import * as z from "zod";

/** Ein Punkt auf der Erde. Zod 4 lehnt NaN/Infinity bei `z.number()` schon ab. */
export const latLngSchema = z.strictObject({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});

/** So viele Stopps pro Anfrage reichen für eine Tagestour; schützt Valhalla/VROOM vor Riesenanfragen. */
export const MAX_STOPS = 50;

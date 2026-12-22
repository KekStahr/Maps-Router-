import type { ActivityEvent } from "./activityText";

interface TourLike {
  readonly technician_id: string;
  readonly stops: readonly { readonly id: string; readonly label: string; readonly status: string }[];
}

/** Der Stopp zur Meldung: gleicher Techniker, Name wie im Ereignis, nicht erreichte zuerst. */
export function alertStopId(tours: readonly TourLike[], event: Pick<ActivityEvent, "technician_id" | "detail">): string | undefined {
  const stops = tours.find((t) => t.technician_id === event.technician_id)?.stops.filter((s) => s.label === event.detail) ?? [];
  return (stops.find((s) => s.status === "nicht-erreicht") ?? stops[0])?.id;
}

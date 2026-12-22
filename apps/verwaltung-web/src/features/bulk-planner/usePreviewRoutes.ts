import type { LatLng } from "@maps/domain";
import { useEffect, useMemo, useState } from "react";
import type { PreviewTour } from "../../map/usePreviewLayer";
import { useServices } from "../../services/services";
import { customerTitle } from "./DayPreview";
import type { Customer, TechnicianInput } from "./gatewayInput";
import type { PlanTour } from "./weekPlan";

/** Farbige Touren für die Karte. Erst gerade Linien, dann die echte Strecke vom Gateway. */
export function usePreviewRoutes(
  tours: readonly PlanTour[],
  customers: ReadonlyMap<string, Customer>,
  startOf: (technicianId: string) => TechnicianInput | undefined,
  colorOf: (technicianId: string) => string,
): PreviewTour[] {
  const { gateway } = useServices();
  const [shapes, setShapes] = useState<ReadonlyMap<string, readonly LatLng[]>>(new Map());

  const base = useMemo(
    () =>
      tours.flatMap((tour) => {
        const tech = startOf(tour.technicianId);
        const stops = tour.stopIds.flatMap((id) => {
          const c = customers.get(id);
          return c ? [{ ...c.address.position, label: customerTitle(c) }] : [];
        });
        if (!tech || stops.length === 0) return [];
        const points = [tech.start, ...stops, ...(tech.end ? [tech.end] : [])];
        return [{ id: tour.technicianId, color: colorOf(tour.technicianId), stops, points, key: points.map((p) => `${p.lat},${p.lng}`).join(";") }];
      }),
    [tours, customers, startOf, colorOf],
  );

  const keys = base.map((b) => b.key).join("|");
  useEffect(() => {
    const controller = new AbortController();
    for (const b of base) {
      if (shapes.has(b.key)) continue;
      const [start, ...rest] = b.points;
      gateway
        .route(start!, rest, controller.signal)
        .then((route) => {
          if (!controller.signal.aborted) setShapes((m) => new Map(m).set(b.key, route.legs.flatMap((l) => l.shape)));
        })
        .catch(() => {}); // Bleibt bei geraden Linien.
    }
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gateway, keys]);

  return useMemo(() => base.map(({ id, color, stops, points, key }) => ({ id, color, stops, line: shapes.get(key) ?? points })), [base, shapes]);
}

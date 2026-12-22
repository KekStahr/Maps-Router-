import { loadSpeedCamerasNear } from "@maps/backend-client";
import type { GpsFix } from "@maps/domain";
import { useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "../../services/supabase";
import { companyAllowsCameras, loadCameras, readCameraSwitch } from "./cameraAccess";
import { fromReport, inRadius, mergeCameras, needsReload, NEARBY_RADIUS_M, type LoadPoint } from "./nearby";
import type { SpeedCamera } from "./nextCamera";

/**
 * Blitzer in der Nähe: gehostete Datei (auf 10 km gekürzt) plus Meldungen der Kollegen. Nur wenn das Büro es
 * erlaubt UND der Schalter an ist. Meldungen werden neu geladen nach 3 km Weg oder 5 Minuten.
 */
export function useNearbyCameras(fix: GpsFix | null): readonly SpeedCamera[] {
  const [enabled, setEnabled] = useState(false);
  const [hosted, setHosted] = useState<readonly SpeedCamera[]>([]);
  const [reports, setReports] = useState<readonly SpeedCamera[]>([]);
  const last = useRef<LoadPoint | null>(null);
  const loading = useRef(false);

  useEffect(() => {
    let alive = true;
    void (async () => {
      try {
        if (!(await readCameraSwitch()) || !(await companyAllowsCameras())) return;
        if (alive) setEnabled(true);
        const loaded = await loadCameras().catch(() => []);
        if (alive) setHosted(loaded);
      } catch {
        // Keine Daten: es wird nicht gewarnt (die Einstellungen sagen warum).
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const here = fix && { lat: fix.lat, lng: fix.lng };
  const key = here ? `${here.lat.toFixed(3)},${here.lng.toFixed(3)}` : "";
  const tick = Math.floor((fix?.timestamp ?? 0) / 60_000);
  useEffect(() => {
    if (!enabled || !here || loading.current || !needsReload(last.current, here, Date.now())) return;
    loading.current = true;
    const point = { point: here, at: Date.now() };
    loadSpeedCamerasNear(supabase, here, NEARBY_RADIUS_M)
      .then((rows) => {
        last.current = point;
        setReports(rows.map(fromReport));
      })
      .catch(() => {
        // Offline: die alten Meldungen bleiben, beim nächsten Takt wird es erneut versucht.
      })
      .finally(() => {
        loading.current = false;
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, key, tick]);

  return useMemo(
    () => (enabled && here ? mergeCameras(inRadius(hosted, here), inRadius(reports, here)) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [enabled, hosted, reports, key],
  );
}

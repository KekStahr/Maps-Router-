import type { GpsFix } from "@maps/domain";
import { useEffect, useMemo, useRef, useState } from "react";
import { Vibration } from "react-native";
import { companyAllowsCameras, loadCameras, readCameraSwitch } from "./cameraAccess";
import { nextCamera, type CameraAhead, type SpeedCamera } from "./nextCamera";

/** Nur wenn Büro erlaubt UND der Schalter an ist UND die Daten da sind: der Blitzer voraus, sonst `null`. Pro Blitzer einmal kurz vibrieren. */
export function useSpeedCameraWarning(fix: GpsFix | null): CameraAhead | null {
  const [cameras, setCameras] = useState<readonly SpeedCamera[] | null>(null);
  const warned = useRef<string | null>(null);

  useEffect(() => {
    let alive = true;
    void (async () => {
      try {
        if (!(await readCameraSwitch()) || !(await companyAllowsCameras())) return;
        const loaded = await loadCameras();
        if (alive) setCameras(loaded);
      } catch {
        // Keine Daten: es wird nicht gewarnt (die Einstellungen sagen warum).
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const ahead = useMemo(
    () => (cameras && fix ? nextCamera(fix, fix.headingDeg, cameras) : null),
    [cameras, fix],
  );
  const id = ahead?.camera.id ?? null;
  useEffect(() => {
    if (id !== null && id !== warned.current) Vibration.vibrate(400);
    if (id !== null) warned.current = id;
  }, [id]);
  return ahead;
}

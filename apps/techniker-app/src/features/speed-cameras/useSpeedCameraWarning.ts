import type { GpsFix } from "@maps/domain";
import { useEffect, useMemo, useRef } from "react";
import { Vibration } from "react-native";
import { nextCamera, type CameraAhead, type SpeedCamera } from "./nextCamera";
import { useNearbyCameras } from "./useNearbyCameras";

/** Blitzer in der Nähe (für die Karte) und der nächste voraus (für die Warnung). Pro Blitzer einmal kurz vibrieren. */
export function useSpeedCameraWarning(fix: GpsFix | null): { readonly ahead: CameraAhead | null; readonly nearby: readonly SpeedCamera[] } {
  const nearby = useNearbyCameras(fix);
  const warned = useRef<string | null>(null);
  const ahead = useMemo(() => (fix && nearby.length ? nextCamera(fix, fix.headingDeg, nearby) : null), [nearby, fix]);
  const id = ahead?.camera.id ?? null;
  useEffect(() => {
    if (id !== null && id !== warned.current) Vibration.vibrate(400);
    if (id !== null) warned.current = id;
  }, [id]);
  return { ahead, nearby };
}

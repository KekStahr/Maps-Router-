import type { GpsFix } from "@maps/domain";
import * as Location from "expo-location";
import { useEffect, useState } from "react";
import { isGpsLost } from "./gpsLost";
import { locationToFix } from "./locationToFix";

/**
 * Die eine GPS-Quelle der App: Navigation, Karte und Senden nutzen dieselben Positionen.
 * `fix` bleibt auf der letzten bekannten Position stehen, `lost` meldet, dass sie veraltet ist.
 */
export function useGpsFix(): { fix: GpsFix | null; lost: boolean } {
  const [fix, setFix] = useState<GpsFix | null>(null);
  const [lastAt, setLastAt] = useState<number | undefined>();
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    let subscription: Location.LocationSubscription | undefined;
    let cancelled = false;
    void Location.watchPositionAsync(
      // Abstand 0: auch im Stand regelmäßig Positionen, sonst sähe ein Halt an der Ampel wie "GPS weg" aus.
      { accuracy: Location.Accuracy.BestForNavigation, timeInterval: 1000, distanceInterval: 0 },
      (location) => {
        setFix(locationToFix(location));
        setLastAt(Date.now());
      },
    ).then((s) => (cancelled ? s.remove() : void (subscription = s)));
    const timer = setInterval(() => setNow(Date.now()), 2000);
    return () => {
      cancelled = true;
      subscription?.remove();
      clearInterval(timer);
    };
  }, []);

  return { fix, lost: isGpsLost(now, lastAt) };
}

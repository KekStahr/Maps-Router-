import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useState } from "react";

const KEY = "tour.home-reached";

/**
 * "Zuhause angekommen" bleibt nur auf dem Handy: Das Büro sieht den Heimweg nicht.
 * Gespeichert wird die Tour-Id, so gilt es am nächsten Tag nicht mehr.
 */
export function useHomeReached(tourId: string | undefined) {
  const [reachedFor, setReachedFor] = useState<string | null>(null);

  useEffect(() => {
    void AsyncStorage.getItem(KEY).then(setReachedFor);
  }, []);

  const markReached = useCallback(async () => {
    if (!tourId) return;
    await AsyncStorage.setItem(KEY, tourId);
    setReachedFor(tourId);
  }, [tourId]);

  return { reached: tourId !== undefined && reachedFor === tourId, markReached };
}

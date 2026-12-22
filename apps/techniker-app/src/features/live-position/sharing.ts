import * as Location from "expo-location";
import { LIVE_POSITION_TASK } from "./livePositionTask";
import { setActiveFlag, setPositionOn } from "./liveStore";
import { resetSendThrottle, switchPositionOff } from "./sendLivePosition";

// Start und Stopp laufen nacheinander, nie durcheinander.
let queue: Promise<unknown> = Promise.resolve();
const serial = <T>(job: () => Promise<T>): Promise<T> => {
  const next = queue.then(job, job);
  queue = next.catch(() => undefined);
  return next;
};

/** Senden einschalten: Merker setzen und, wenn erlaubt, auch im Hintergrund weiterlaufen. */
export const startSharing = () =>
  serial(async () => {
    resetSendThrottle();
    await setActiveFlag(true);
    setPositionOn(true);
    const background = await Location.getBackgroundPermissionsAsync();
    // Ohne Hintergrund-Erlaubnis läuft das Senden nur bei geöffneter App.
    if (!background.granted) return;
    if (await Location.hasStartedLocationUpdatesAsync(LIVE_POSITION_TASK)) return;
    await Location.startLocationUpdatesAsync(LIVE_POSITION_TASK, {
      accuracy: Location.Accuracy.Balanced,
      timeInterval: 5000,
      distanceInterval: 30,
      pausesUpdatesAutomatically: false,
      showsBackgroundLocationIndicator: true,
      foregroundService: {
        notificationTitle: "Techniker-Navi",
        notificationBody: "Das Büro sieht dein Auto, solange deine Tour läuft.",
      },
    });
  }).catch(() => undefined);

/** Senden ausschalten. Die Zeile in der Datenbank bleibt, wird aber leer (`clear`). */
export const stopSharing = (clear = false) =>
  serial(async () => {
    setPositionOn(false);
    await setActiveFlag(false);
    if (await Location.hasStartedLocationUpdatesAsync(LIVE_POSITION_TASK)) {
      await Location.stopLocationUpdatesAsync(LIVE_POSITION_TASK);
    }
    if (clear) await switchPositionOff();
  }).catch(() => undefined);

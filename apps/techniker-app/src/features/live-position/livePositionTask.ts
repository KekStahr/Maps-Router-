import * as Location from "expo-location";
import * as TaskManager from "expo-task-manager";
import { BRANCH_RADIUS_M, isWithin } from "../navigation/arrival";
import { loadBranchTarget, markBranchArrived } from "../day-end/branchArrival";
import { isActiveFlagSet, setActiveFlag } from "./liveStore";
import { locationToFix } from "./locationToFix";
import { sendLivePosition } from "./sendLivePosition";

export const LIVE_POSITION_TASK = "live-position";

async function stopQuietly() {
  await setActiveFlag(false);
  if (await Location.hasStartedLocationUpdatesAsync(LIVE_POSITION_TASK).catch(() => false)) {
    await Location.stopLocationUpdatesAsync(LIVE_POSITION_TASK).catch(() => undefined);
  }
}

// Auf oberster Ebene, nicht in einer Komponente: Das System startet die Aufgabe auch ohne geöffnete App.
TaskManager.defineTask<{ locations: Location.LocationObject[] }>(LIVE_POSITION_TASK, async ({ data, error }) => {
  if (error) return;
  // Nach einem Neustart oder nach Tourende darf nichts mehr gesendet werden.
  if (!(await isActiveFlagSet())) return stopQuietly();

  const location = data?.locations.at(-1);
  if (!location) return;
  const fix = locationToFix(location);

  const result = await sendLivePosition({
    lat: fix.lat,
    lng: fix.lng,
    heading: fix.headingDeg ?? null,
    speedMps: fix.speedMps ?? null,
  });
  if (result === "denied") return stopQuietly();

  // Auf dem Weg zur Filiale: Ankunft auch im Hintergrund melden.
  const target = await loadBranchTarget();
  if (target && isWithin(fix, target, BRANCH_RADIUS_M)) {
    try {
      await markBranchArrived(target.tourId);
      await stopQuietly();
    } catch {
      // Beim nächsten Fix nochmal.
    }
  }
});

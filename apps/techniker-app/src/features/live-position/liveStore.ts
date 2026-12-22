import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

/** Merkt über App-Neustarts, ob gerade gesendet werden darf. Die Hintergrundaufgabe liest das. */
const ACTIVE_KEY = "live-position.active";

export const setActiveFlag = (on: boolean) =>
  on ? AsyncStorage.setItem(ACTIVE_KEY, "1") : AsyncStorage.removeItem(ACTIVE_KEY);
export const isActiveFlagSet = async () => (await AsyncStorage.getItem(ACTIVE_KEY)) === "1";

/** Anzeige "Position an / aus": nur im Speicher, nur für die Oberfläche. */
let on = false;
const listeners = new Set<() => void>();

export function setPositionOn(value: boolean) {
  if (on === value) return;
  on = value;
  listeners.forEach((l) => l());
}

export const usePositionOn = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    () => on,
  );

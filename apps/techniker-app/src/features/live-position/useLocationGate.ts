import * as Location from "expo-location";
import { useCallback, useEffect, useState } from "react";
import { AppState } from "react-native";

/** explain = noch nie gefragt, denied = vom Benutzer abgelehnt (nur in den Einstellungen änderbar). */
export type LocationGate = "checking" | "explain" | "denied" | "ok";

export function useLocationGate() {
  const [gate, setGate] = useState<LocationGate>("checking");

  const check = useCallback(async () => {
    const p = await Location.getForegroundPermissionsAsync();
    setGate(p.granted ? "ok" : p.canAskAgain ? "explain" : "denied");
  }, []);

  useEffect(() => {
    void check();
    // Zurück aus den Einstellungen: neu prüfen.
    const sub = AppState.addEventListener("change", (s) => s === "active" && void check());
    return () => sub.remove();
  }, [check]);

  /** Erst Vordergrund, dann Hintergrund. Wird der Hintergrund abgelehnt, läuft die App trotzdem. */
  const request = useCallback(async () => {
    const foreground = await Location.requestForegroundPermissionsAsync();
    if (foreground.granted) await Location.requestBackgroundPermissionsAsync().catch(() => undefined);
    await check();
  }, [check]);

  return { gate, request };
}

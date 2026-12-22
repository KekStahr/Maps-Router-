import type { GpsFix } from "@maps/domain";
import { useEffect, useRef } from "react";
import { sendLivePosition } from "./sendLivePosition";
import { startSharing, stopSharing } from "./sharing";

const HEARTBEAT_CHECK_MS = 20_000;

/**
 * Sendet die Position, solange `active` gilt (Tour läuft, Büro darf sie sehen).
 * Die Positionen kommen von derselben GPS-Quelle wie die Navigation.
 */
export function useLiveSharing(active: boolean, fix: GpsFix | null): void {
  const latest = useRef(fix);
  latest.current = fix;
  const activeRef = useRef(active);
  activeRef.current = active;

  // Nach "nicht erlaubt" nicht weiter versuchen, bis die Phase wechselt.
  const blocked = useRef(false);

  const send = useRef(async () => {
    const f = latest.current;
    if (!f || !activeRef.current || blocked.current) return;
    const result = await sendLivePosition({
      lat: f.lat,
      lng: f.lng,
      heading: f.headingDeg ?? null,
      speedMps: f.speedMps ?? null,
    });
    // Die Datenbank sagt "nicht erlaubt": still aufhören.
    if (result === "denied") {
      blocked.current = true;
      void stopSharing();
    }
  }).current;

  useEffect(() => {
    blocked.current = false;
    if (active) void startSharing();
    else void stopSharing();
  }, [active]);

  useEffect(() => {
    void send();
  }, [fix, send]);

  // Auch im Stand ab und zu melden (die Drosselung entscheidet, ob wirklich gesendet wird).
  useEffect(() => {
    const timer = setInterval(() => void send(), HEARTBEAT_CHECK_MS);
    return () => clearInterval(timer);
  }, [send]);
}

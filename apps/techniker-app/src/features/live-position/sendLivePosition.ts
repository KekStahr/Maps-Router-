import { supabase } from "../../services/supabase";
import { shouldSendPosition, type LastSent } from "./throttle";

export interface SendablePosition {
  readonly lat: number;
  readonly lng: number;
  readonly heading: number | null;
  readonly speedMps: number | null;
}

export type SendResult = "sent" | "skipped" | "denied";

let last: LastSent | undefined;

/** Beim Start einer neuen Sendephase von vorn zählen. */
export const resetSendThrottle = () => {
  last = undefined;
};

/**
 * Eigene Position melden (eine Zeile, immer überschrieben, keine Historie).
 * `denied` = die Datenbank erlaubt es gerade nicht (42501 außerhalb der Tour, 23514 in der Pause): sofort aufhören, nichts anzeigen.
 */
export async function sendLivePosition(p: SendablePosition): Promise<SendResult> {
  const now = Date.now();
  if (!shouldSendPosition(last, p, now)) return "skipped";
  const previous = last;
  last = { lat: p.lat, lng: p.lng, at: now };

  const { data } = await supabase.auth.getSession();
  const userId = data.session?.user.id;
  if (!userId) return "skipped";
  const { error } = await supabase
    .from("live_positions")
    .upsert({ technician_id: userId, lat: p.lat, lng: p.lng, heading: p.heading, speed_mps: p.speedMps });
  if (!error) return "sent";
  // 23514: in der Pause nimmt die Datenbank keinen Ort an. Ein später GPS-Punkt beendet die Pause nie.
  if (error.code === "42501" || error.code === "23514") return "denied";
  last = previous; // Netzfehler: beim nächsten Fix gleich nochmal versuchen
  return "skipped";
}

/** Eigene Position ausschalten, ohne die Zeile zu löschen: Koordinaten werden leer. */
export async function switchPositionOff(): Promise<void> {
  last = undefined;
  const { data } = await supabase.auth.getSession();
  const userId = data.session?.user.id;
  if (!userId) return;
  await supabase
    .from("live_positions")
    .update({ lat: null, lng: null, heading: null, speed_mps: null })
    .eq("technician_id", userId);
}

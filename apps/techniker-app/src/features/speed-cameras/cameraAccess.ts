import AsyncStorage from "@react-native-async-storage/async-storage";
import { env } from "../../services/env";
import { supabase } from "../../services/supabase";
import { createCameraLoader } from "./cameraLoader";

const KEY = "speedCameraWarning";

export const loadCameras = createCameraLoader(env.blitzerUrl);

/** Schalter nur auf diesem Handy; ohne Eintrag AUS. */
export async function readCameraSwitch(): Promise<boolean> {
  return (await AsyncStorage.getItem(KEY)) === "1";
}
export async function writeCameraSwitch(on: boolean): Promise<void> {
  await AsyncStorage.setItem(KEY, on ? "1" : "0");
}

/** Darf das Büro die Warnung anbieten? (companies.speed_camera_allowed; die Datenbank zeigt nur die eigene Firma.) */
export async function companyAllowsCameras(): Promise<boolean> {
  const { data } = await supabase.from("companies").select("speed_camera_allowed").maybeSingle();
  return (data as { speed_camera_allowed?: boolean | null } | null)?.speed_camera_allowed === true;
}

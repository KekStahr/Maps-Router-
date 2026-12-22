import { parseCameras } from "./parseCameras";
import type { SpeedCamera } from "./nextCamera";

/** Lädt die Blitzer-Datei einmal und merkt sie im Speicher; ein Fehlschlag wird nicht gemerkt (nächster Versuch lädt neu). */
export function createCameraLoader(url: string, fetchFn: typeof fetch = fetch) {
  let cache: Promise<SpeedCamera[]> | null = null;
  return (): Promise<SpeedCamera[]> => {
    if (!url) return Promise.reject(new Error("Keine Adresse für Blitzerdaten."));
    cache ??= fetchFn(url)
      .then((res) => {
        if (!res.ok) throw new Error(`Blitzerdaten: HTTP ${res.status}`);
        return res.json();
      })
      .then(parseCameras)
      .catch((e: unknown) => {
        cache = null;
        throw e;
      });
    return cache;
  };
}

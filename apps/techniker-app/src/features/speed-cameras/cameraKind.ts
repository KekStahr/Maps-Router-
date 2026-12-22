import type { SpeedCameraKind } from "@maps/backend-client";

export type { SpeedCameraKind };

export const KIND_LABEL: Readonly<Record<SpeedCameraKind, string>> = {
  fest: "Standblitzer",
  mobil: "Mobiler Blitzer",
};

/** Form des Symbols: Kasten auf dem Mast (fest) oder Kamera auf dem Stativ (mobil). */
export const kindShape = (kind: SpeedCameraKind): "pole" | "tripod" => (kind === "mobil" ? "tripod" : "pole");

import type { ManeuverKind } from "@maps/domain";

export type ArrowGlyph = "arrow" | "uturn" | "roundabout" | "flag" | "ferry";

export interface ManeuverIcon {
  readonly glyph: ArrowGlyph;
  /** Drehung des Pfeils in Grad, 0 = geradeaus, positiv = rechts. */
  readonly rotation: number;
}

// Record statt Funktion: kommt eine neue Manöverart dazu, meldet TypeScript die fehlende Zeile.
const ICONS: Record<ManeuverKind, ManeuverIcon> = {
  start: { glyph: "arrow", rotation: 0 },
  geradeaus: { glyph: "arrow", rotation: 0 },
  "leicht-rechts": { glyph: "arrow", rotation: 45 },
  rechts: { glyph: "arrow", rotation: 90 },
  "scharf-rechts": { glyph: "arrow", rotation: 135 },
  "leicht-links": { glyph: "arrow", rotation: -45 },
  links: { glyph: "arrow", rotation: -90 },
  "scharf-links": { glyph: "arrow", rotation: -135 },
  wenden: { glyph: "uturn", rotation: 0 },
  kreisverkehr: { glyph: "roundabout", rotation: 0 },
  "kreisverkehr-verlassen": { glyph: "arrow", rotation: 0 },
  "spur-halten-rechts": { glyph: "arrow", rotation: 25 },
  "spur-halten-links": { glyph: "arrow", rotation: -25 },
  einfaedeln: { glyph: "arrow", rotation: 25 },
  faehre: { glyph: "ferry", rotation: 0 },
  auffahrt: { glyph: "arrow", rotation: 25 },
  ausfahrt: { glyph: "arrow", rotation: 25 },
  ziel: { glyph: "flag", rotation: 0 },
};

export const maneuverIcon = (kind: ManeuverKind): ManeuverIcon => ICONS[kind];

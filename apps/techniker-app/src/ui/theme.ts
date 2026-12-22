import { radii, spacing } from "@maps/design-tokens";
import type { TextStyle, ViewStyle } from "react-native";

/**
 * Dunkle Glas-Oberfläche über der Karte (gleiche Sprache wie die Verwaltung).
 * Lokal definiert, bis die Tokens in @maps/design-tokens liegen: danach hierher verschieben.
 */
export const theme = {
  ink: "#0E1A2B",
  panel: "rgba(14,26,43,0.82)",
  /** Etwas heller als das Panel: Knöpfe und Felder auf dem Panel. */
  raised: "rgba(234,240,247,0.10)",
  border: "rgba(234,240,247,0.16)",
  text: "#EAF0F7",
  muted: "#93A6BF",
  /** Monteur-Türkis: unterwegs, Hauptaktion. */
  accent: "#1FC2AE",
  onAccent: "#06241F",
  /** Wartet, Pause. */
  amber: "#F5A524",
  /** Verspätet, Fehler. */
  red: "#EF5466",
  onRed: "#2A0A10",
  /** Autos der Kollegen. */
  colleague: "#93A6BF",
} as const;

export const panelRadius = radii.lg + 4;

/** Das Glas-Panel selbst. */
export const panel: ViewStyle = {
  backgroundColor: theme.panel,
  borderRadius: panelRadius,
  borderWidth: 1,
  borderColor: theme.border,
  padding: spacing.md,
};

/** Ziffern gleich breit: Uhrzeiten springen nicht. */
export const tabular: TextStyle = { fontVariant: ["tabular-nums"] };

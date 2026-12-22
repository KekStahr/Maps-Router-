import { fontSizes, fontWeights, radii, spacing } from "@maps/design-tokens";
import type { SpeedingLevel } from "@maps/navigation-core";
import { StyleSheet, Text, View } from "react-native";
import { tabular, theme } from "../../ui/theme";

interface Props {
  readonly speedKmh: number | undefined;
  /** Zahl = Limit; `null`/`undefined` = kein oder unbekanntes Limit: dann kein Schild. */
  readonly limitKmh: number | null | undefined;
  readonly speeding: SpeedingLevel;
}

/** Rundes deutsches Tempolimit-Schild und daneben die aktuelle Geschwindigkeit. */
export function SpeedBadge({ speedKmh, limitKmh, speeding }: Props) {
  const major = speeding === "major";
  return (
    <View style={styles.row}>
      {typeof limitKmh === "number" && (
        <View style={styles.sign} accessible accessibilityLabel={`Tempolimit ${limitKmh}`}>
          <Text style={[styles.limit, tabular]} maxFontSizeMultiplier={1.2}>
            {limitKmh}
          </Text>
        </View>
      )}
      {speedKmh !== undefined && (
        <View style={[styles.speed, major && styles.speedMajor]} accessible accessibilityLabel={`${speedKmh} Kilometer pro Stunde`}>
          <Text
            maxFontSizeMultiplier={1.2}
            style={[styles.speedNumber, tabular, { color: major ? theme.onRed : speeding === "minor" ? theme.amber : theme.text }]}
          >
            {speedKmh}
          </Text>
          <Text style={[styles.unit, major && { color: theme.onRed }]} maxFontSizeMultiplier={1.2}>
            km/h
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  sign: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 7,
    borderColor: "#D0021B",
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  limit: { fontSize: fontSizes.title, fontWeight: fontWeights.bold, color: "#000000" },
  speed: {
    minWidth: 72,
    alignItems: "center",
    backgroundColor: theme.panel,
    borderRadius: radii.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderWidth: 1,
    borderColor: theme.border,
  },
  speedMajor: { backgroundColor: theme.red, borderColor: theme.red },
  speedNumber: { fontSize: fontSizes.title + 8, fontWeight: fontWeights.bold },
  unit: { fontSize: fontSizes.small, color: theme.muted },
});

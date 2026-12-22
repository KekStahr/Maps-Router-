import { fontSizes, fontWeights, spacing } from "@maps/design-tokens";
import type { NextManeuver } from "@maps/navigation-core";
import { StyleSheet, Text, View } from "react-native";
import { panel, tabular, theme } from "../../ui/theme";
import { formatDistance } from "./formatTrip";
import { ManeuverArrow } from "./ManeuverArrow";

interface Props {
  /** `null`: kein Manöver mehr vor uns. */
  readonly next: NextManeuver | null;
}

/** Oben: Pfeil, große Entfernung, Straße. */
export function Banner({ next }: Props) {
  if (!next) return null;
  const { maneuver, distanceM } = next;
  const street = maneuver.streetName ?? maneuver.instruction;
  return (
    <View
      style={styles.banner}
      accessible
      accessibilityLabel={`In ${formatDistance(distanceM)}: ${maneuver.instruction}`}
    >
      <ManeuverArrow kind={maneuver.kind} size={72} color={theme.accent} />
      <View style={styles.texts}>
        <Text style={[styles.distance, tabular]} maxFontSizeMultiplier={1.3} adjustsFontSizeToFit numberOfLines={1}>
          {formatDistance(distanceM)}
        </Text>
        <Text style={styles.street} maxFontSizeMultiplier={1.3} numberOfLines={2}>
          {street}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { ...panel, flexDirection: "row", alignItems: "center", gap: spacing.md },
  texts: { flex: 1 },
  distance: { fontSize: fontSizes.maneuverDistance, fontWeight: fontWeights.bold, color: theme.text },
  street: { fontSize: fontSizes.title, color: theme.muted },
});

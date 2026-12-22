import { fontSizes, fontWeights, radii, spacing } from "@maps/design-tokens";
import { StyleSheet, Text, View } from "react-native";
import { theme } from "../../ui/theme";
import { usePositionOn } from "./liveStore";

/** Zeigt klar, ob das Büro die Position sieht. */
export function PositionIndicator() {
  const on = usePositionOn();
  const text = on ? "Position an" : "Position aus";
  return (
    <View style={styles.chip} accessible accessibilityLabel={`${text}. ${on ? "Das Büro sieht dein Auto." : "Das Büro sieht dein Auto nicht."}`}>
      <View style={[styles.dot, { backgroundColor: on ? theme.accent : theme.muted }]} />
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: spacing.sm,
    backgroundColor: theme.panel,
    borderRadius: radii.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: theme.border,
  },
  dot: { width: 12, height: 12, borderRadius: 6 },
  text: { fontSize: fontSizes.small + 1, fontWeight: fontWeights.semibold, color: theme.text },
});

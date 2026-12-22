import { fontSizes, radii, spacing } from "@maps/design-tokens";
import { StyleSheet, Text } from "react-native";
import { theme } from "../ui/theme";

/** Quellenangabe der Kartendaten (Pflicht): klein, aber immer sichtbar, unter dem Panel rechts. */
export function MapCredit() {
  return (
    <Text style={styles.credit} pointerEvents="none">
      © OpenStreetMap, OpenFreeMap
    </Text>
  );
}

const styles = StyleSheet.create({
  credit: {
    alignSelf: "flex-end",
    fontSize: fontSizes.small - 4,
    color: theme.text,
    backgroundColor: theme.panel,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.xs,
    marginBottom: spacing.xs,
  },
});

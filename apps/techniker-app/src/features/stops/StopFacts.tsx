import { fontSizes, fontWeights, radii, spacing } from "@maps/design-tokens";
import { StyleSheet, Text, View } from "react-native";
import { tabular, theme } from "../../ui/theme";
import type { AppStop } from "../tour/toStops";
import { deviceLabel, formatWindow } from "./text";

/** Termin beim Kunden, Etage und Gerät, jeweils nur wenn vorhanden. */
export function StopFacts({ stop }: { readonly stop: AppStop }) {
  const window = formatWindow(stop.windowFrom, stop.windowTo);
  const device = deviceLabel(stop.device);
  if (!window && !device && !stop.floor) return null;
  return (
    <View style={styles.row}>
      {window && (
        <View style={styles.chip} accessible accessibilityLabel={`Termin ${window}`}>
          <Text style={styles.hint}>Termin</Text>
          <Text style={[styles.value, tabular]}>{window}</Text>
        </View>
      )}
      {stop.floor && (
        <View style={styles.chip} accessible accessibilityLabel={`Etage ${stop.floor}`}>
          <Text style={styles.hint}>Etage</Text>
          <Text style={styles.value}>{stop.floor}</Text>
        </View>
      )}
      {device && (
        <View style={styles.chip} accessible accessibilityLabel={`Gerät ${device}`}>
          <Text style={styles.hint}>Gerät</Text>
          <Text style={styles.value}>{device}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  chip: { backgroundColor: theme.raised, borderRadius: radii.md, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  hint: { fontSize: fontSizes.small, color: theme.muted },
  value: { fontSize: fontSizes.body, fontWeight: fontWeights.semibold, color: theme.text },
});

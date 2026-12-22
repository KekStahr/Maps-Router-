import { fontSizes, fontWeights, spacing } from "@maps/design-tokens";
import { StyleSheet, Text, View } from "react-native";
import { tabular } from "../../ui/theme";

interface Props {
  /** Zahl = Limit; `null`/`undefined` = kein oder unbekanntes Limit: dann kein Schild. */
  readonly limitKmh: number | null | undefined;
}

/** Rundes deutsches Tempolimit-Schild. Die eigene Geschwindigkeit wird bewusst nicht gezeigt. */
export function SpeedBadge({ limitKmh }: Props) {
  return (
    <View style={styles.row}>
      {typeof limitKmh === "number" && (
        <View style={styles.sign} accessible accessibilityLabel={`Tempolimit ${limitKmh}`}>
          <Text style={[styles.limit, tabular]} maxFontSizeMultiplier={1.2}>
            {limitKmh}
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
});

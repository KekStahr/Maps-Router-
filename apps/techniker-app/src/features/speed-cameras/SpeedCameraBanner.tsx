import { fontSizes, fontWeights, spacing } from "@maps/design-tokens";
import { StyleSheet, Text, View } from "react-native";
import { formatDistance } from "../navigation/formatTrip";
import { panel, tabular, theme } from "../../ui/theme";
import { CameraIcon } from "./CameraIcon";
import { KIND_LABEL } from "./cameraKind";
import { formatMaxspeed } from "./parseCameras";
import type { CameraAhead } from "./nextCamera";

/** Schmaler Hinweis oben in der Navigation: "Blitzer in 300 m · 50 km/h". */
export function SpeedCameraBanner({ ahead }: { readonly ahead: CameraAhead }) {
  const speed = formatMaxspeed(ahead.camera.maxspeed);
  const text = `${KIND_LABEL[ahead.camera.kind]} in ${formatDistance(ahead.distanceM)}${speed ? ` · ${speed}` : ""}`;
  return (
    <View style={styles.banner} accessible accessibilityRole="alert" accessibilityLabel={text}>
      <CameraIcon kind={ahead.camera.kind} size={36} />
      <Text style={[styles.text, tabular]} maxFontSizeMultiplier={1.3} numberOfLines={1}>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { ...panel, flexDirection: "row", alignItems: "center", gap: spacing.sm, paddingVertical: spacing.sm, borderColor: theme.amber, borderWidth: 2 },
  text: { flexShrink: 1, fontSize: fontSizes.title, fontWeight: fontWeights.bold, color: theme.amber },
});

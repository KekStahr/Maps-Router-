import { minTouchTarget, spacing } from "@maps/design-tokens";
import { useState } from "react";
import { Alert, StyleSheet, Switch, Text, View } from "react-native";
import { theme } from "../../ui/theme";
import { BigButton } from "../../ui/BigButton";
import { writeCameraSwitch } from "../speed-cameras/cameraAccess";
import { CameraIcon } from "../speed-cameras/CameraIcon";
import { KIND_LABEL } from "../speed-cameras/cameraKind";
import { SettingsSection, settingsText } from "./SettingsSection";
import { CAMERA_MISSING_TEXT, CAMERA_WARNING_TEXT } from "./settingsLogic";

interface Props {
  readonly initial: boolean;
  readonly dataAvailable: boolean;
  readonly onChange: (on: boolean) => void;
  readonly onReport: () => void;
}

/** Blitzerwarner: nur auf diesem Handy, Standard aus; Einschalten erst nach Bestätigung. */
export function CameraSection({ initial, dataAvailable, onChange, onReport }: Props) {
  const [on, setOn] = useState(initial);

  const set = (next: boolean) => {
    setOn(next);
    onChange(next);
    void writeCameraSwitch(next);
  };
  const toggle = (next: boolean) => {
    if (!next) return set(false);
    Alert.alert("Blitzerwarner einschalten?", CAMERA_WARNING_TEXT, [
      { text: "Abbrechen", style: "cancel" },
      { text: "Trotzdem einschalten", onPress: () => set(true) },
    ]);
  };

  return (
    <SettingsSection title="Blitzerwarner">
      <View style={styles.row}>
        <Text style={[settingsText.body, styles.label]}>Warnung in der Navigation</Text>
        <Switch
          value={on}
          onValueChange={toggle}
          disabled={!dataAvailable && !on}
          accessibilityLabel="Blitzerwarner"
          trackColor={{ true: theme.accent, false: theme.raised }}
        />
      </View>
      {!dataAvailable && <Text style={settingsText.muted}>{CAMERA_MISSING_TEXT}</Text>}
      <Text style={settingsText.muted}>Gilt nur auf diesem Handy.</Text>
      <View style={styles.legend}>
        {(["fest", "mobil"] as const).map((k) => (
          <View key={k} style={styles.legendItem}>
            <CameraIcon kind={k} size={22} />
            <Text style={settingsText.muted}>{KIND_LABEL[k]}</Text>
          </View>
        ))}
      </View>
      {on && <BigButton label="Blitzer melden" variant="secondary" compact onPress={onReport} />}
    </SettingsSection>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: spacing.md, minHeight: minTouchTarget + 8 },
  label: { flex: 1 },
  legend: { flexDirection: "row", gap: spacing.md },
  legendItem: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
});

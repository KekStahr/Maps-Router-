import { fontSizes, fontWeights, minTouchTarget, radii, spacing } from "@maps/design-tokens";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { errorText } from "../../ui/errorText";
import { theme } from "../../ui/theme";
import { saveStartFrom } from "./saveSettings";
import { SettingsSection, settingsText } from "./SettingsSection";
import type { StartFrom } from "./settingsLogic";

interface Props {
  readonly userId: string;
  readonly value: StartFrom;
  readonly branchName: string | null;
}

const OPTIONS: { value: StartFrom; label: string }[] = [
  { value: "zuhause", label: "Zuhause" },
  { value: "firma", label: "Firma" },
];

/** Wo der Tag beginnt: Zuhause oder Firma. Die Filiale kommt vom Büro und ist nur zu lesen. */
export function StartSection({ userId, value, branchName }: Props) {
  const [current, setCurrent] = useState(value);
  const [error, setError] = useState<string | null>(null);

  const choose = async (next: StartFrom) => {
    if (next === current) return;
    const before = current;
    setCurrent(next);
    try {
      await saveStartFrom(userId, next);
      setError(null);
    } catch (e) {
      setCurrent(before);
      setError(errorText(e));
    }
  };

  return (
    <SettingsSection title="Tagesstart">
      <View style={styles.choices}>
        {OPTIONS.map((o) => {
          const disabled = o.value === "firma" && !branchName;
          const selected = current === o.value;
          return (
            <Pressable
              key={o.value}
              accessibilityRole="radio"
              accessibilityState={{ selected, disabled }}
              disabled={disabled}
              onPress={() => void choose(o.value)}
              style={[styles.choice, selected && styles.selected, disabled && styles.dim]}
            >
              <Text style={[styles.label, selected && styles.labelSelected]}>{o.label}</Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={settingsText.body}>Firma / Filiale: {branchName ?? "noch keine zugeordnet"}</Text>
      {error && <Text style={settingsText.error}>{error}</Text>}
    </SettingsSection>
  );
}

const styles = StyleSheet.create({
  choices: { flexDirection: "row", gap: spacing.sm },
  choice: {
    flex: 1,
    minHeight: 56,
    minWidth: minTouchTarget,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.raised,
    alignItems: "center",
    justifyContent: "center",
  },
  selected: { backgroundColor: theme.accent, borderColor: theme.accent },
  dim: { opacity: 0.45 },
  label: { fontSize: fontSizes.body + 1, fontWeight: fontWeights.bold, color: theme.text },
  labelSelected: { color: theme.onAccent },
});

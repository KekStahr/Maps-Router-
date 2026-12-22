import { fontSizes, fontWeights, spacing } from "@maps/design-tokens";
import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import { panel, theme } from "../../ui/theme";

/** Ein Glas-Block mit Überschrift. */
export function SettingsSection({ title, children }: { readonly title: string; readonly children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      {children}
    </View>
  );
}

export const settingsText = StyleSheet.create({
  body: { fontSize: fontSizes.body + 1, color: theme.text },
  muted: { fontSize: fontSizes.body, color: theme.muted },
  error: { fontSize: fontSizes.body, color: theme.red },
});

const styles = StyleSheet.create({
  section: { ...panel, gap: spacing.sm },
  title: { fontSize: fontSizes.title, fontWeight: fontWeights.bold, color: theme.text },
});

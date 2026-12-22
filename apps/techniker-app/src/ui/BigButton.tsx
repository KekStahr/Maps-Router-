import { fontSizes, fontWeights, minTouchTarget, radii, spacing } from "@maps/design-tokens";
import { ActivityIndicator, Pressable, StyleSheet, Text, type ViewStyle } from "react-native";
import { theme } from "./theme";

type Variant = "primary" | "success" | "secondary" | "danger";

interface Props {
  readonly label: string;
  readonly onPress: () => void;
  /** `primary` und `success` sehen gleich aus: die eine Hauptaktion des Bildschirms. */
  readonly variant?: Variant;
  /** Kleiner, aber immer noch mindestens 56 px hoch. */
  readonly compact?: boolean;
  readonly busy?: boolean;
  readonly disabled?: boolean;
  readonly style?: ViewStyle;
}

const BACKGROUND: Record<Variant, string> = {
  primary: theme.accent,
  success: theme.accent,
  secondary: theme.raised,
  danger: theme.red,
};
const FOREGROUND: Record<Variant, string> = {
  primary: theme.onAccent,
  success: theme.onAccent,
  secondary: theme.text,
  danger: theme.onRed,
};

export function BigButton({ label, onPress, variant = "primary", compact, busy, disabled, style }: Props) {
  const inactive = busy || disabled;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!inactive, busy: !!busy }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: BACKGROUND[variant], minHeight: compact ? minTouchTarget : 76 },
        variant === "secondary" && styles.outline,
        pressed && styles.pressed,
        disabled && !busy && styles.dim,
        style,
      ]}
    >
      {busy ? (
        <ActivityIndicator color={FOREGROUND[variant]} />
      ) : (
        <Text style={[styles.label, { color: FOREGROUND[variant], fontSize: compact ? fontSizes.body : fontSizes.title + 2 }]}>
          {label}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radii.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  outline: { borderWidth: 1, borderColor: theme.border },
  pressed: { opacity: 0.78 },
  dim: { opacity: 0.45 },
  label: { fontWeight: fontWeights.bold, textAlign: "center" },
});

import { fontSizes, fontWeights, minTouchTarget, radii, spacing } from "@maps/design-tokens";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { tabular, theme } from "../../ui/theme";
import { cardHint, cardTime, statusLabel, type CardTone } from "./dayPlan";

const TONE_COLOR: Record<CardTone, string> = {
  done: theme.green,
  skipped: theme.muted,
  unreachable: theme.amber,
  current: theme.accent,
  open: theme.muted,
};

interface Props {
  readonly kicker: string;
  readonly title: string;
  readonly subtitle?: string | undefined;
  readonly stop?: Parameters<typeof cardTime>[0];
  readonly width: number;
  readonly focused: boolean;
  readonly dim: boolean;
  readonly tappable: boolean;
  readonly onPress: () => void;
  /** Oben rechts, z. B. der ⋯-Knopf. */
  readonly corner?: ReactNode;
  /** Unten, nur auf der Karte mit Fokus. */
  readonly children?: ReactNode;
}

/** Eine Karte im Tagesplan: "Stopp 2", Name, Adresse, Zeit, Etage/Info; Fokus = blauer Rand. */
export function StopCard({ kicker, title, subtitle, stop, width, focused, dim, tappable, onPress, corner, children }: Props) {
  const status = stop && statusLabel(stop);
  const time = stop && cardTime(stop);
  const hint = stop && cardHint(stop);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: focused, disabled: !tappable }}
      accessibilityLabel={[kicker, title, status?.text, time].filter(Boolean).join(", ")}
      disabled={!tappable}
      onPress={onPress}
      style={[styles.card, { width }, focused && styles.focused, dim && styles.dim]}
    >
      <View style={styles.head}>
        <Text style={styles.kicker}>{kicker}</Text>
        {status && (
          <Text style={[styles.status, { color: TONE_COLOR[status.tone] }]}>
            {status.tone === "done" ? "✓ " : ""}
            {status.text}
          </Text>
        )}
        <View style={styles.spacer} />
        {corner}
      </View>
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
      {subtitle && (
        <Text style={styles.sub} numberOfLines={1}>
          {subtitle}
        </Text>
      )}
      {(time || hint) && (
        <Text style={styles.sub} numberOfLines={1}>
          {time && <Text style={[styles.time, tabular]}>{time}</Text>}
          {time && hint ? "  ·  " : ""}
          {hint && <Text style={styles.hint}>{hint}</Text>}
        </Text>
      )}
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.panel,
    borderRadius: radii.lg,
    borderWidth: 2,
    borderColor: theme.border,
    padding: spacing.md,
    gap: 2,
  },
  focused: { borderColor: theme.focus, backgroundColor: "rgba(14,26,43,0.94)" },
  dim: { opacity: 0.5 },
  head: { flexDirection: "row", alignItems: "center", gap: spacing.sm, minHeight: minTouchTarget - 16 },
  kicker: { fontSize: fontSizes.small, fontWeight: fontWeights.bold, color: theme.muted },
  status: { fontSize: fontSizes.small, fontWeight: fontWeights.bold },
  spacer: { flex: 1 },
  title: { fontSize: fontSizes.title, fontWeight: fontWeights.bold, color: theme.text },
  sub: { fontSize: fontSizes.body, color: theme.muted },
  time: { color: theme.text, fontWeight: fontWeights.semibold },
  hint: { color: theme.amber },
});

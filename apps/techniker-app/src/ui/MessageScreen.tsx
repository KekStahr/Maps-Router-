import { fontSizes, fontWeights, spacing } from "@maps/design-tokens";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BigButton } from "./BigButton";
import { theme } from "./theme";

interface Props {
  readonly title: string;
  readonly text: string;
  readonly buttons?: readonly { label: string; onPress: () => void; secondary?: boolean }[];
}

/** Ein Bildschirm, eine Nachricht, große Knöpfe. */
export function MessageScreen({ title, text, buttons = [] }: Props) {
  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.body}>
        <View style={styles.bar} />
        <Text accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
        <Text style={styles.text}>{text}</Text>
      </View>
      <View style={styles.buttons}>
        {buttons.map((b) => (
          <BigButton key={b.label} label={b.label} onPress={b.onPress} variant={b.secondary ? "secondary" : "primary"} />
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.ink, padding: spacing.lg },
  body: { flex: 1, justifyContent: "center", gap: spacing.md },
  bar: { width: 44, height: 5, borderRadius: 3, backgroundColor: theme.accent },
  title: { fontSize: fontSizes.title + 6, fontWeight: fontWeights.bold, color: theme.text },
  text: { fontSize: fontSizes.body + 1, color: theme.muted, lineHeight: 26 },
  buttons: { gap: spacing.md },
});

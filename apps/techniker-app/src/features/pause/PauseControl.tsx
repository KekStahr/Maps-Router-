import { fontSizes, fontWeights, spacing } from "@maps/design-tokens";
import { StyleSheet, Text, View } from "react-native";
import { BigButton } from "../../ui/BigButton";
import { panel, theme } from "../../ui/theme";
import { useAction } from "../../ui/useAction";

interface Props {
  /** Nur während der Tour anzeigen. */
  readonly tracking: boolean;
  readonly paused: boolean;
  readonly onPause: () => Promise<void>;
  readonly onResume: () => Promise<void>;
}

/** Knopf "Pause / private Fahrt" und, solange pausiert, ein großer Anzeiger mit "Weiter". */
export function PauseControl({ tracking, paused, onPause, onResume }: Props) {
  const pause = useAction(onPause);
  const resume = useAction(onResume);
  const error = pause.error ?? resume.error;
  if (!tracking && !paused) return null;

  return (
    <View style={styles.wrap}>
      {paused ? (
        <View style={styles.banner} accessibilityRole="alert">
          <Text style={styles.bannerText}>Pause, Standort aus</Text>
          <BigButton label="Weiter" onPress={() => void resume.run()} busy={resume.busy} />
        </View>
      ) : (
        <BigButton compact variant="secondary" label="Pause / private Fahrt" onPress={() => void pause.run()} busy={pause.busy} style={styles.small} />
      )}
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  small: { alignSelf: "flex-start", backgroundColor: theme.panel },
  banner: { ...panel, borderColor: theme.amber, borderWidth: 2, gap: spacing.sm },
  bannerText: { fontSize: fontSizes.title, fontWeight: fontWeights.bold, color: theme.amber },
  error: { fontSize: fontSizes.body, color: theme.red, fontWeight: fontWeights.semibold, backgroundColor: theme.panel, padding: spacing.sm },
});

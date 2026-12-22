import { fontSizes, fontWeights, spacing } from "@maps/design-tokens";
import type { LatLng } from "@maps/domain";
import { StyleSheet, Text, View } from "react-native";
import { BigButton } from "../../ui/BigButton";
import { theme } from "../../ui/theme";
import { useAction } from "../../ui/useAction";
import { chooseBranch, chooseHome } from "./saveDayEnd";

interface Props {
  readonly tourId: string;
  /** Wo wir gerade sind (für die nächste Filiale). */
  readonly from: LatLng;
  readonly onSaved: () => Promise<void>;
}

/** Nach dem letzten Stopp: zwei große Knöpfe. */
export function DayEndChoiceCard({ tourId, from, onSaved }: Props) {
  const home = useAction(async () => {
    await chooseHome(tourId);
    await onSaved();
  });
  const branch = useAction(async () => {
    await chooseBranch(tourId, from);
    await onSaved();
  });
  const error = home.error ?? branch.error;
  return (
    <View style={styles.card}>
      <Text style={styles.title} accessibilityRole="header">
        Alle Stopps erledigt. Wohin jetzt?
      </Text>
      <BigButton label="Nach Hause" onPress={() => void home.run()} busy={home.busy} disabled={branch.busy} />
      <BigButton label="Zurück zur Filiale" variant="secondary" onPress={() => void branch.run()} busy={branch.busy} disabled={home.busy} />
      {error && (
        <Text style={styles.error} accessibilityRole="alert">
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  title: { fontSize: fontSizes.title + 2, fontWeight: fontWeights.bold, color: theme.text },
  error: { fontSize: fontSizes.body, color: theme.red, fontWeight: fontWeights.semibold },
});

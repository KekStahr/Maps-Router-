import { fontSizes, fontWeights, spacing } from "@maps/design-tokens";
import type { EndFrom } from "@maps/backend-client";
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
  /** Vorauswahl aus dem Profil bzw. dem Tagesplan: steht oben als großer Knopf. */
  readonly preferred: EndFrom;
  /** Filiale aus dem Profil; ohne gilt die nächste. */
  readonly branchId?: string | undefined;
  readonly branchName?: string | null | undefined;
  readonly onSaved: () => Promise<void>;
}

/** Nach dem letzten Stopp: zwei große Knöpfe, die Vorauswahl zuerst. */
export function DayEndChoiceCard({ tourId, from, preferred, branchId, branchName, onSaved }: Props) {
  const home = useAction(async () => {
    await chooseHome(tourId);
    await onSaved();
  });
  const branch = useAction(async () => {
    await chooseBranch(tourId, from, branchId);
    await onSaved();
  });
  const error = home.error ?? branch.error;
  const homeFirst = preferred === "zuhause";
  const buttons = [
    { key: "home", label: "Nach Hause", action: home, other: branch },
    { key: "branch", label: branchName ? `Zur Filiale ${branchName}` : "Zurück zur Filiale", action: branch, other: home },
  ];
  if (!homeFirst) buttons.reverse();
  return (
    <View style={styles.card}>
      <Text style={styles.title} accessibilityRole="header">
        Alle Stopps erledigt. Wohin jetzt?
      </Text>
      {buttons.map((b, i) => (
        <BigButton
          key={b.key}
          label={b.label}
          variant={i === 0 ? "primary" : "secondary"}
          onPress={() => void b.action.run()}
          busy={b.action.busy}
          disabled={b.other.busy}
        />
      ))}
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

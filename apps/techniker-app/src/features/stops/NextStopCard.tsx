import { fontSizes, fontWeights, spacing } from "@maps/design-tokens";
import { StyleSheet, Text, View } from "react-native";
import { BigButton } from "../../ui/BigButton";
import { theme } from "../../ui/theme";
import { useAction } from "../../ui/useAction";
import type { AppStop } from "../tour/toStops";
import { QuickActions } from "./QuickActions";
import { StopFacts } from "./StopFacts";

interface Props {
  readonly stop: AppStop;
  readonly officePhone: string | null;
  readonly onStart: (stop: AppStop) => Promise<void>;
  readonly onAddAddress: () => void;
  /** Überschrift, Standard "Als Nächstes". */
  readonly kicker?: string | undefined;
}

/** "Nächster Stopp": Adresse, Termin, Etage, Gerät, Info vom Büro, Anrufen und ein großer Knopf "Losfahren". */
export function NextStopCard({ stop, officePhone, onStart, onAddAddress, kicker = "Als Nächstes" }: Props) {
  const start = useAction(onStart);
  return (
    <View style={styles.card}>
      <Text style={styles.kicker}>{kicker}</Text>
      <Text style={styles.label} accessibilityRole="header">
        {stop.label}
      </Text>
      {stop.address !== stop.label && <Text style={styles.text}>{stop.address}</Text>}
      <StopFacts stop={stop} />
      {stop.note && (
        <View style={styles.note} accessible accessibilityLabel={`Info: ${stop.note}`}>
          <Text style={styles.noteLabel}>Info</Text>
          <Text style={styles.noteText}>{stop.note}</Text>
        </View>
      )}
      {start.error && (
        <Text style={styles.error} accessibilityRole="alert">
          {start.error} Tippe nochmal auf „Losfahren“.
        </Text>
      )}
      <BigButton label="Losfahren" onPress={() => void start.run(stop)} busy={start.busy} />
      <QuickActions customerPhone={stop.phone} officePhone={officePhone} onAddAddress={onAddAddress} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
  kicker: { fontSize: fontSizes.body, color: theme.accent, fontWeight: fontWeights.semibold },
  label: { fontSize: fontSizes.title + 6, fontWeight: fontWeights.bold, color: theme.text },
  text: { fontSize: fontSizes.body + 1, color: theme.muted },
  note: { gap: 2, borderLeftWidth: 3, borderLeftColor: theme.amber, paddingLeft: spacing.sm },
  noteLabel: { fontSize: fontSizes.small, fontWeight: fontWeights.bold, color: theme.amber },
  noteText: { fontSize: fontSizes.body, color: theme.text },
  error: { fontSize: fontSizes.body, color: theme.red, fontWeight: fontWeights.semibold },
});

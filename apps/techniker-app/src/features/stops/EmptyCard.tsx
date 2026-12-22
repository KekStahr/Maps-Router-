import { fontSizes, fontWeights, spacing } from "@maps/design-tokens";
import { StyleSheet, Text, View } from "react-native";
import { BigButton } from "../../ui/BigButton";
import { theme } from "../../ui/theme";

interface Props {
  readonly kind: "empty" | "finished";
  /** Eine Adresse kann nur hinzugefügt werden, wenn es eine Tour gibt. */
  readonly canAdd: boolean;
  readonly onAddAddress: () => void;
  readonly onSignOut: () => void;
}

/** Keine Tour oder Feierabend: freundlich, ohne Technik. */
export function EmptyCard({ kind, canAdd, onAddAddress, onSignOut }: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.title} accessibilityRole="header">
        {kind === "empty" ? "Heute ist noch keine Tour da" : "Feierabend!"}
      </Text>
      <Text style={styles.text}>
        {kind === "empty"
          ? "Sobald dein Büro eine Tour für dich anlegt, siehst du sie hier."
          : "Schönen Abend. Kommt noch ein Kunde dazu, kannst du eine Adresse hinzufügen."}
      </Text>
      {canAdd && <BigButton label="Adresse hinzufügen" onPress={onAddAddress} />}
      <BigButton label="Abmelden" onPress={onSignOut} variant="secondary" compact />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
  title: { fontSize: fontSizes.title + 2, fontWeight: fontWeights.bold, color: theme.text },
  text: { fontSize: fontSizes.body + 1, color: theme.muted },
});

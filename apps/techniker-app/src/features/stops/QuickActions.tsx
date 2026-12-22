import { spacing } from "@maps/design-tokens";
import { Linking, StyleSheet, View } from "react-native";
import { BigButton } from "../../ui/BigButton";
import { telUrl } from "./text";

interface Props {
  readonly customerPhone: string | undefined;
  readonly officePhone: string | null;
  readonly onAddAddress: () => void;
}

/** Kunde anrufen, Büro anrufen, Adresse hinzufügen: je ein Tipp. */
export function QuickActions({ customerPhone, officePhone, onAddAddress }: Props) {
  const call = (phone: string | null | undefined) => () => {
    const url = telUrl(phone);
    if (url) void Linking.openURL(url);
  };
  return (
    <View style={styles.row}>
      {telUrl(customerPhone) && (
        <BigButton compact variant="secondary" label="Kunde anrufen" onPress={call(customerPhone)} style={styles.item} />
      )}
      {telUrl(officePhone) && (
        <BigButton compact variant="secondary" label="Büro anrufen" onPress={call(officePhone)} style={styles.item} />
      )}
      <BigButton compact variant="secondary" label="Adresse +" onPress={onAddAddress} style={styles.item} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  item: { flexGrow: 1, flexBasis: "30%" },
});

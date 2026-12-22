import { fontSizes, fontWeights, spacing } from "@maps/design-tokens";
import { Modal, StyleSheet, Text, View } from "react-native";
import { BigButton } from "./BigButton";
import { PANEL_MAX_WIDTH, panel, theme } from "./theme";

interface Props {
  readonly visible: boolean;
  readonly title: string;
  readonly text?: string | undefined;
  readonly confirmLabel?: string;
  readonly busy?: boolean;
  readonly error?: string | null;
  readonly onConfirm: () => void;
  readonly onCancel: () => void;
}

/** Große, fette Rückfrage mit "Ja" und "Abbrechen". */
export function ConfirmDialog({ visible, title, text, confirmLabel = "Ja", busy, error, onConfirm, onCancel }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel} statusBarTranslucent>
      <View style={styles.backdrop}>
        <View style={styles.box} accessibilityViewIsModal>
          <Text style={styles.title} accessibilityRole="header">
            {title}
          </Text>
          {text && <Text style={styles.text}>{text}</Text>}
          <BigButton label={confirmLabel} onPress={onConfirm} busy={!!busy} />
          <BigButton label="Abbrechen" variant="secondary" compact onPress={onCancel} disabled={!!busy} />
          {error && (
            <Text style={styles.error} accessibilityRole="alert">
              {error}
            </Text>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "center", padding: spacing.lg },
  box: { ...panel, backgroundColor: theme.ink, gap: spacing.md, width: "100%", maxWidth: PANEL_MAX_WIDTH, alignSelf: "center" },
  title: { fontSize: fontSizes.title + 6, fontWeight: fontWeights.bold, color: theme.text },
  text: { fontSize: fontSizes.body + 1, color: theme.muted },
  error: { fontSize: fontSizes.body, color: theme.red, fontWeight: fontWeights.semibold },
});

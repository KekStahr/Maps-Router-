import { fontSizes, fontWeights, minTouchTarget, radii, spacing } from "@maps/design-tokens";
import { useState } from "react";
import { Modal, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BigButton } from "../../ui/BigButton";
import { PANEL_MAX_WIDTH, panel, theme } from "../../ui/theme";
import { useAction } from "../../ui/useAction";
import { cleanNote } from "../stops/text";
import type { AppStop } from "../tour/toStops";
import { unreachableErrorText, type UnreachableChoice } from "./stopMenu";

interface Props {
  readonly stop: AppStop | null;
  readonly choices: readonly UnreachableChoice[];
  readonly onChoose: (stop: AppStop, choice: UnreachableChoice, note: string | undefined) => Promise<void>;
  readonly onClose: () => void;
}

const LABELS: Record<UnreachableChoice, string> = { spaeter: "Später nochmal versuchen", ueberspringen: "Überspringen" };

/** Nach "Kunde nicht erreichbar": gemeldet ist schon; hier später nochmal oder überspringen, mit kurzer Notiz. */
export function UnreachableSheet({ stop, choices, onChoose, onClose }: Props) {
  const [note, setNote] = useState("");
  const choose = useAction(async (s: AppStop, c: UnreachableChoice) => {
    await onChoose(s, c, cleanNote(note));
    setNote("");
  }, unreachableErrorText);
  const close = () => {
    setNote("");
    onClose();
  };

  return (
    <Modal visible={stop !== null} transparent animationType="slide" onRequestClose={close} statusBarTranslucent>
      <View style={styles.backdrop}>
        <SafeAreaView edges={["bottom"]} style={styles.wrap}>
          <View style={styles.sheet} accessibilityViewIsModal>
            <Text style={styles.title} accessibilityRole="header">
              {stop?.label} nicht erreicht
            </Text>
            <Text style={styles.text}>Das Büro ist informiert.{choices.length ? " Wie geht es weiter?" : ""}</Text>
            {choices.length > 0 && (
              <TextInput
                style={styles.input}
                value={note}
                onChangeText={setNote}
                placeholder="Kurze Notiz (freiwillig), z. B. niemand öffnet"
                placeholderTextColor={theme.muted}
                accessibilityLabel="Notiz, freiwillig"
                maxLength={500}
              />
            )}
            {stop &&
              choices.map((c, i) => (
                <BigButton
                  key={c}
                  label={LABELS[c]}
                  variant={i === 0 ? "primary" : "secondary"}
                  compact={i > 0}
                  busy={choose.busy}
                  onPress={() => void choose.run(stop, c)}
                />
              ))}
            {choose.error && (
              <Text style={styles.error} accessibilityRole="alert">
                {choose.error}
              </Text>
            )}
            <BigButton label="Schließen" variant="secondary" compact onPress={close} disabled={choose.busy} />
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.55)", justifyContent: "flex-end" },
  wrap: { padding: spacing.sm, alignItems: "center" },
  sheet: { ...panel, backgroundColor: theme.ink, gap: spacing.sm, width: "100%", maxWidth: PANEL_MAX_WIDTH },
  title: { fontSize: fontSizes.title + 4, fontWeight: fontWeights.bold, color: theme.text },
  text: { fontSize: fontSizes.body + 1, color: theme.muted },
  input: { minHeight: minTouchTarget, backgroundColor: theme.raised, borderWidth: 1, borderColor: theme.border, borderRadius: radii.md, paddingHorizontal: spacing.md, fontSize: fontSizes.body, color: theme.text },
  error: { fontSize: fontSizes.body, color: theme.red, fontWeight: fontWeights.semibold },
});

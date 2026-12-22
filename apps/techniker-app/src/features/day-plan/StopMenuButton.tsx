import { fontSizes, fontWeights, minTouchTarget, radii, spacing } from "@maps/design-tokens";
import { useState } from "react";
import { Linking, Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BigButton } from "../../ui/BigButton";
import { PANEL_MAX_WIDTH, panel, theme } from "../../ui/theme";
import { useAction } from "../../ui/useAction";
import type { AppStop } from "../tour/toStops";
import { menuState, unreachableErrorText } from "./stopMenu";

interface Props {
  readonly stop: AppStop;
  readonly centralPhone: string | null;
  /** Meldet "nicht erreicht" und öffnet danach die Auswahl (später / überspringen). */
  readonly onUnreachable: (stop: AppStop) => Promise<void>;
}

/** Der ⋯-Knopf eines Stopps: Kunde anrufen, Zentrale anrufen, Kunde nicht erreichbar. */
export function StopMenuButton({ stop, centralPhone, onUnreachable }: Props) {
  const [open, setOpen] = useState(false);
  const { customer, central } = menuState(stop.phone, centralPhone);
  const report = useAction(async () => {
    await onUnreachable(stop);
    setOpen(false);
  }, unreachableErrorText);
  // Nur die Wählscheibe öffnen, die Nummer steht drin; anrufen tippt der Techniker selbst.
  const dial = (url: string | undefined) => () => {
    if (url) void Linking.openURL(url);
    setOpen(false);
  };
  const canReport = stop.status !== "erledigt" && stop.status !== "uebersprungen";

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Mehr zu ${stop.label}`}
        hitSlop={8}
        onPress={() => setOpen(true)}
        style={({ pressed }) => [styles.dots, pressed && styles.pressed]}
      >
        <Text style={styles.dotsText}>⋯</Text>
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)} statusBarTranslucent>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)} accessibilityLabel="Schließen">
          <SafeAreaView edges={["bottom"]} style={styles.sheetWrap} pointerEvents="box-none">
            <Pressable style={styles.sheet} accessibilityViewIsModal>
              <Text style={styles.title} numberOfLines={1} accessibilityRole="header">
                {stop.label}
              </Text>
              <BigButton label="Kunde anrufen" variant="secondary" disabled={!customer} onPress={dial(customer)} />
              {!customer && <Text style={styles.hint}>Keine Telefonnummer vom Kunden.</Text>}
              <BigButton label="Zentrale anrufen" variant="secondary" disabled={!central} onPress={dial(central)} />
              {!central && <Text style={styles.hint}>Keine Nummer der Zentrale eingetragen.</Text>}
              {canReport && <BigButton label="Kunde nicht erreichbar" variant="secondary" busy={report.busy} onPress={() => void report.run()} />}
              {report.error && (
                <Text style={styles.error} accessibilityRole="alert">
                  {report.error}
                </Text>
              )}
              <BigButton label="Schließen" variant="secondary" compact onPress={() => setOpen(false)} />
            </Pressable>
          </SafeAreaView>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  dots: { minWidth: minTouchTarget, minHeight: minTouchTarget - 16, alignItems: "center", justifyContent: "center", borderRadius: radii.md, backgroundColor: theme.raised },
  pressed: { opacity: 0.7 },
  dotsText: { fontSize: fontSizes.title + 4, lineHeight: fontSizes.title + 8, fontWeight: fontWeights.bold, color: theme.text },
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.55)", justifyContent: "flex-end" },
  sheetWrap: { padding: spacing.sm, alignItems: "center" },
  sheet: { ...panel, backgroundColor: theme.ink, gap: spacing.sm, width: "100%", maxWidth: PANEL_MAX_WIDTH },
  title: { fontSize: fontSizes.title + 2, fontWeight: fontWeights.bold, color: theme.text, marginBottom: spacing.xs },
  hint: { fontSize: fontSizes.small, color: theme.muted, marginTop: -spacing.xs },
  error: { fontSize: fontSizes.body, color: theme.red, fontWeight: fontWeights.semibold },
});
